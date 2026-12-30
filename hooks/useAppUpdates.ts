import * as Updates from 'expo-updates';
import { useCallback, useEffect, useState } from 'react';
import {
  debugLog,
  isUpdateEnabled,
  type UpdateError,
  type UpdateInfo,
  type UpdateStatus,
} from '../utils/updateConfig';
import {
  canDownloadUpdate,
  formatUpdateError,
  getUserSettings,
  retryWithBackoff,
  setLastCheckTime,
  shouldCheckForUpdates,
} from '../utils/updateHelpers';

interface UseAppUpdatesReturn {
  // 상태
  status: UpdateStatus;
  isUpdateAvailable: boolean;
  isDownloading: boolean;
  isPending: boolean;
  isChecking: boolean;
  downloadProgress: number;
  error: UpdateError | null;

  // 업데이트 정보
  updateInfo: UpdateInfo | null;
  currentlyRunning: Updates.CurrentlyRunningInfo;

  // 액션
  checkForUpdate: () => Promise<void>;
  downloadUpdate: () => Promise<boolean>;
  applyUpdate: (force?: boolean) => Promise<void>;
  dismissUpdate: () => void;

  // 유틸리티
  canUpdate: boolean;
  lastChecked: Date | null;
}

export const useAppUpdates = (): UseAppUpdatesReturn => {
  const [status, setStatus] = useState<UpdateStatus>('idle');
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [error, setError] = useState<UpdateError | null>(null);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  // expo-updates useUpdates Hook 사용
  const {
    currentlyRunning,
    isUpdateAvailable: nativeIsUpdateAvailable,
    isUpdatePending: nativeIsUpdatePending,
    isDownloading: nativeIsDownloading,
    isChecking: nativeIsChecking,
    downloadError,
    availableUpdate,
    checkError,
    lastCheckForUpdateTimeSinceRestart,
  } = Updates.useUpdates();

  // 업데이트 사용 가능 여부
  const canUpdate = isUpdateEnabled();

  // 상태 계산
  const isUpdateAvailable = nativeIsUpdateAvailable;
  const isDownloading = nativeIsDownloading;
  const isPending = nativeIsUpdatePending;
  const isChecking = nativeIsChecking;

  // 에러 처리
  useEffect(() => {
    if (downloadError) {
      setError(formatUpdateError(downloadError));
      setStatus('error');
    } else if (checkError) {
      setError(formatUpdateError(checkError));
      setStatus('error');
    } else {
      setError(null);
    }
  }, [downloadError, checkError]);

  // 상태 업데이트
  useEffect(() => {
    if (isChecking) {
      setStatus('checking');
    } else if (isUpdateAvailable) {
      setStatus('available');
    } else if (isDownloading) {
      setStatus('downloading');
    } else if (isPending) {
      setStatus('pending');
    } else if (error) {
      setStatus('error');
    } else {
      setStatus('idle');
    }
  }, [isChecking, isUpdateAvailable, isDownloading, isPending, error]);

  // 업데이트 정보 설정
  useEffect(() => {
    if (availableUpdate) {
      setUpdateInfo({
        isAvailable: true,
        manifest: availableUpdate.manifest,
        createdAt: availableUpdate.createdAt,
        updateId: availableUpdate.updateId,
        runtimeVersion: currentlyRunning.runtimeVersion,
      });
    } else {
      setUpdateInfo(null);
    }
  }, [availableUpdate, currentlyRunning.runtimeVersion]);

  // 마지막 체크 시간 업데이트
  useEffect(() => {
    if (lastCheckForUpdateTimeSinceRestart) {
      setLastChecked(lastCheckForUpdateTimeSinceRestart);
    }
  }, [lastCheckForUpdateTimeSinceRestart]);

  // 업데이트 다운로드 함수
  const downloadUpdate = useCallback(async (): Promise<boolean> => {
    if (!(canUpdate && isUpdateAvailable)) {
      debugLog('Cannot download update');
      return false;
    }

    let progressInterval: ReturnType<typeof setInterval> | undefined;

    try {
      debugLog('Downloading update...');

      const userSettings = await getUserSettings();
      const canDownload = await canDownloadUpdate(userSettings);

      if (!canDownload) {
        debugLog('Cannot download update due to network restrictions');
        return false;
      }

      setStatus('downloading');
      setError(null);
      setDownloadProgress(0);

      // Advance the progress indicator while the update request is in flight.
      progressInterval = setInterval(() => {
        setDownloadProgress((prev) => {
          if (prev >= 90) {
            return prev;
          }
          return prev + 10;
        });
      }, 500);

      const result = await retryWithBackoff(async () => {
        return await Updates.fetchUpdateAsync();
      });

      setDownloadProgress(100);

      if (result.isNew) {
        debugLog('Update downloaded successfully');
        setStatus('pending');
      } else {
        debugLog('Update was already downloaded');
        setStatus('pending');
      }
      return true;
    } catch (err) {
      const updateError = formatUpdateError(err as Error);
      setError(updateError);
      setStatus('error');
      debugLog('Download update failed', err);
      return false;
    } finally {
      if (progressInterval) {
        clearInterval(progressInterval);
      }
    }
  }, [canUpdate, isUpdateAvailable]);

  // 업데이트 체크 함수
  const checkForUpdate = useCallback(async (): Promise<void> => {
    if (!canUpdate) {
      debugLog('Updates are disabled');
      return;
    }

    try {
      debugLog('Checking for updates...');

      const userSettings = await getUserSettings();
      if (!userSettings.autoCheck) {
        debugLog('Auto check is disabled');
        return;
      }

      const shouldCheck = await shouldCheckForUpdates();
      if (!shouldCheck) {
        debugLog('Too soon to check for updates');
        return;
      }

      setStatus('checking');
      setError(null);

      // 재시도 로직과 함께 업데이트 체크
      const result = await retryWithBackoff(async () => {
        return await Updates.checkForUpdateAsync();
      });

      await setLastCheckTime();

      if (result.isAvailable) {
        debugLog('Update is available', result);

        setUpdateInfo({
          isAvailable: true,
          manifest: result.manifest,
          createdAt: new Date(),
          updateId: undefined,
          runtimeVersion: currentlyRunning.runtimeVersion,
        });

        setStatus('available');

        // 자동 다운로드 설정이 활성화되어 있으면 다운로드 시작
        if (userSettings.autoDownload) {
          const canDownload = await canDownloadUpdate(userSettings);
          if (canDownload) {
            debugLog('Auto-downloading update...');
            await downloadUpdate();
          }
        }
      } else {
        debugLog('No update available');
        setStatus('idle');
      }
    } catch (err) {
      const updateError = formatUpdateError(err as Error);
      setError(updateError);
      setStatus('error');
      debugLog('Check for update failed', err);
    }
  }, [canUpdate, currentlyRunning.runtimeVersion, downloadUpdate]);

  // 업데이트 적용 함수
  const applyUpdate = useCallback(async (force = false): Promise<void> => {
    if (!(canUpdate && (isPending || force))) {
      debugLog('Cannot apply update');
      return;
    }

    try {
      debugLog('Applying update...');

      await Updates.reloadAsync();
    } catch (err) {
      const updateError = formatUpdateError(err as Error);
      setError(updateError);
      setStatus('error');
      debugLog('Apply update failed', err);
    }
  }, [canUpdate, isPending]);

  // 업데이트 무시 함수
  const dismissUpdate = useCallback((): void => {
    debugLog('Update dismissed');
    setStatus('idle');
    setUpdateInfo(null);
    setError(null);
  }, []);

  // 앱 포그라운드 시 자동 체크
  useEffect(() => {
    if (canUpdate) {
      checkForUpdate();
    }
  }, [canUpdate, checkForUpdate]);

  return {
    // 상태
    status,
    isUpdateAvailable,
    isDownloading,
    isPending,
    isChecking,
    downloadProgress,
    error,

    // 업데이트 정보
    updateInfo,
    currentlyRunning,

    // 액션
    checkForUpdate,
    downloadUpdate,
    applyUpdate,
    dismissUpdate,

    // 유틸리티
    canUpdate,
    lastChecked,
  };
};
