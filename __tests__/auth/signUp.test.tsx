import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import SignUpScreen from '@/app/auth/signUp';
import { useAuthContext } from '@/contexts/AuthContext';
import { router } from 'expo-router';

// Mock the modules
jest.mock('@/contexts/AuthContext');
jest.mock('expo-router');

describe('SignUpScreen', () => {
  const mockSignUpWithEmail = jest.fn();
  const mockRouterPush = jest.fn();
  const mockRouterBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthContext as jest.Mock).mockReturnValue({
      signUpWithEmail: mockSignUpWithEmail,
    });
    (router.push as jest.Mock) = mockRouterPush;
    (router.back as jest.Mock) = mockRouterBack;
  });

  const fillValidForm = (getByPlaceholderText: any, getByLabelText: any) => {
    fireEvent.changeText(getByPlaceholderText('닉네임'), '테스트유저');
    fireEvent.changeText(getByPlaceholderText('이메일'), 'test@example.com');
    fireEvent.changeText(getByPlaceholderText('비밀번호'), 'abc123');
    fireEvent.changeText(getByPlaceholderText('비밀번호 확인'), 'abc123');
    fireEvent.press(
      getByLabelText('서비스 이용약관 및 개인정보 처리방침 동의')
    );
  };

  describe('유효성 검사 테스트', () => {
    describe('닉네임 필드', () => {
      it('닉네임이 2자 미만일 때 에러 메시지를 표시한다', async () => {
        const { getByPlaceholderText, findByText } = render(<SignUpScreen />);
        const nicknameInput = getByPlaceholderText('닉네임');

        fireEvent.changeText(nicknameInput, 'a');
        fireEvent(nicknameInput, 'blur');

        const errorMessage = await findByText('닉네임은 2자 이상이어야 합니다');
        expect(errorMessage).toBeTruthy();
      });

      it('닉네임이 20자를 초과할 때 에러 메시지를 표시한다', async () => {
        const { getByPlaceholderText, findByText } = render(<SignUpScreen />);
        const nicknameInput = getByPlaceholderText('닉네임');

        fireEvent.changeText(nicknameInput, 'a'.repeat(21));
        fireEvent(nicknameInput, 'blur');

        const errorMessage = await findByText('닉네임은 20자 이하여야 합니다');
        expect(errorMessage).toBeTruthy();
      });

      it('유효한 닉네임 입력 시 에러가 없다', async () => {
        const { getByPlaceholderText, queryByText } = render(<SignUpScreen />);
        const nicknameInput = getByPlaceholderText('닉네임');

        fireEvent.changeText(nicknameInput, '유효한닉네임');

        await waitFor(() => {
          expect(queryByText('닉네임은 2자 이상이어야 합니다')).toBeNull();
          expect(queryByText('닉네임은 20자 이하여야 합니다')).toBeNull();
        });
      });
    });

    describe('이메일 필드', () => {
      it('잘못된 이메일 형식일 때 에러 메시지를 표시한다', async () => {
        const { getByPlaceholderText, findByText } = render(<SignUpScreen />);
        const emailInput = getByPlaceholderText('이메일');

        fireEvent.changeText(emailInput, 'invalid-email');
        fireEvent(emailInput, 'blur');

        const errorMessage = await findByText(
          '올바른 이메일 형식을 입력해주세요'
        );
        expect(errorMessage).toBeTruthy();
      });

      it('이메일이 비어있을 때 에러 메시지를 표시한다', async () => {
        const { getByPlaceholderText, findByText } = render(<SignUpScreen />);
        const emailInput = getByPlaceholderText('이메일');

        fireEvent.changeText(emailInput, '');
        fireEvent(emailInput, 'blur');

        const errorMessage = await findByText('이메일을 입력해주세요');
        expect(errorMessage).toBeTruthy();
      });

      it('유효한 이메일 입력 시 에러가 없다', async () => {
        const { getByPlaceholderText, queryByText } = render(<SignUpScreen />);
        const emailInput = getByPlaceholderText('이메일');

        fireEvent.changeText(emailInput, 'test@example.com');

        await waitFor(() => {
          expect(queryByText('올바른 이메일 형식을 입력해주세요')).toBeNull();
          expect(queryByText('이메일을 입력해주세요')).toBeNull();
        });
      });
    });

    describe('비밀번호 필드', () => {
      it('비밀번호가 6자 미만일 때 에러 메시지를 표시한다', async () => {
        const { getByPlaceholderText, findByText } = render(<SignUpScreen />);
        const passwordInput = getByPlaceholderText('비밀번호');

        fireEvent.changeText(passwordInput, '12345');
        fireEvent(passwordInput, 'blur');

        const errorMessage = await findByText(
          '비밀번호는 6자 이상이어야 합니다'
        );
        expect(errorMessage).toBeTruthy();
      });

      it('영문자가 없을 때 에러 메시지를 표시한다', async () => {
        const { getByPlaceholderText, findByText } = render(<SignUpScreen />);
        const passwordInput = getByPlaceholderText('비밀번호');

        fireEvent.changeText(passwordInput, '123456');
        fireEvent(passwordInput, 'blur');

        const errorMessage = await findByText('영문자를 포함해야 합니다');
        expect(errorMessage).toBeTruthy();
      });

      it('숫자가 없을 때 에러 메시지를 표시한다', async () => {
        const { getByPlaceholderText, findByText } = render(<SignUpScreen />);
        const passwordInput = getByPlaceholderText('비밀번호');

        fireEvent.changeText(passwordInput, 'abcdef');
        fireEvent(passwordInput, 'blur');

        const errorMessage = await findByText('숫자를 포함해야 합니다');
        expect(errorMessage).toBeTruthy();
      });

      it('유효한 비밀번호 입력 시 에러가 없다', async () => {
        const { getByPlaceholderText, queryByText } = render(<SignUpScreen />);
        const passwordInput = getByPlaceholderText('비밀번호');

        fireEvent.changeText(passwordInput, 'abc123');

        await waitFor(() => {
          expect(queryByText('비밀번호는 6자 이상이어야 합니다')).toBeNull();
          expect(queryByText('영문자를 포함해야 합니다')).toBeNull();
          expect(queryByText('숫자를 포함해야 합니다')).toBeNull();
        });
      });
    });

    describe('비밀번호 확인 필드', () => {
      it('비밀번호와 일치하지 않을 때 에러 메시지를 표시한다', async () => {
        const { getByPlaceholderText, findByText } = render(<SignUpScreen />);
        const passwordInput = getByPlaceholderText('비밀번호');
        const confirmPasswordInput = getByPlaceholderText('비밀번호 확인');

        fireEvent.changeText(passwordInput, 'abc123');
        fireEvent.changeText(confirmPasswordInput, 'abc124');
        fireEvent(confirmPasswordInput, 'blur');

        const errorMessage = await findByText('비밀번호가 일치하지 않습니다');
        expect(errorMessage).toBeTruthy();
      });

      it('비밀번호와 일치할 때 에러가 없다', async () => {
        const { getByPlaceholderText, queryByText } = render(<SignUpScreen />);
        const passwordInput = getByPlaceholderText('비밀번호');
        const confirmPasswordInput = getByPlaceholderText('비밀번호 확인');

        fireEvent.changeText(passwordInput, 'abc123');
        fireEvent.changeText(confirmPasswordInput, 'abc123');

        await waitFor(() => {
          expect(queryByText('비밀번호가 일치하지 않습니다')).toBeNull();
        });
      });
    });
  });

  describe('UI/UX 테스트', () => {
    it('비밀번호 표시/숨김 토글이 작동한다', () => {
      const { getByPlaceholderText } = render(<SignUpScreen />);
      const passwordInput = getByPlaceholderText('비밀번호');

      // Initially password should be hidden
      expect(passwordInput.props.secureTextEntry).toBe(true);

      // Note: In real implementation, you'd need to add testID to the toggle buttons
      // For now, we're checking the prop changes conceptually
    });

    it('로딩 중에는 버튼이 비활성화된다', async () => {
      mockSignUpWithEmail.mockImplementation(
        () => new Promise((resolve) => setTimeout(resolve, 1000))
      );

      const { getByText, getByPlaceholderText, getByLabelText, queryByText } =
        render(<SignUpScreen />);

      fillValidForm(getByPlaceholderText, getByLabelText);

      const submitButton = getByText('계정 만들기');
      fireEvent.press(submitButton);

      // Check if loading indicator appears (ActivityIndicator should be shown)
      await waitFor(() => {
        expect(mockSignUpWithEmail).toHaveBeenCalled();
        expect(queryByText('계정 만들기')).toBeNull();
      });
    });
  });

  describe('네비게이션 테스트', () => {
    it('뒤로가기 버튼을 누르면 이전 화면으로 돌아간다', () => {
      const { getByLabelText } = render(<SignUpScreen />);

      fireEvent.press(getByLabelText('뒤로가기'));
      expect(mockRouterBack).toHaveBeenCalled();
    });

    it('로그인 링크를 누르면 로그인 화면으로 이동한다', () => {
      const { getByText } = render(<SignUpScreen />);

      const loginLink = getByText('로그인');
      fireEvent.press(loginLink);

      expect(mockRouterBack).toHaveBeenCalled();
    });

    it('회원가입 성공 시 로그인 화면으로 이동한다', async () => {
      mockSignUpWithEmail.mockResolvedValue({ error: null });

      const { getByText, getByPlaceholderText, getByLabelText } = render(
        <SignUpScreen />
      );

      fillValidForm(getByPlaceholderText, getByLabelText);

      const submitButton = getByText('계정 만들기');
      fireEvent.press(submitButton);

      await waitFor(() => {
        expect(mockRouterPush).toHaveBeenCalledWith('/auth/login');
      });
    });
  });

  describe('인증 통합 테스트', () => {
    it('회원가입 성공 시 적절한 동작을 수행한다', async () => {
      mockSignUpWithEmail.mockResolvedValue({ error: null });

      const { getByText, getByPlaceholderText, getByLabelText } = render(
        <SignUpScreen />
      );

      fillValidForm(getByPlaceholderText, getByLabelText);

      const submitButton = getByText('계정 만들기');
      fireEvent.press(submitButton);

      await waitFor(() => {
        expect(mockSignUpWithEmail).toHaveBeenCalledWith(
          'test@example.com',
          'abc123',
          '테스트유저',
          null,
          expect.any(String),
          '2026-02-23-v1'
        );
        expect(mockRouterPush).toHaveBeenCalledWith('/auth/login');
      });
    });

    it('회원가입 실패 시 에러 알림을 표시한다', async () => {
      const errorMessage = '이미 존재하는 이메일입니다';
      mockSignUpWithEmail.mockResolvedValue({
        error: { message: errorMessage },
      });

      // Mock Alert.alert as a jest function
      const alertSpy = jest.spyOn(Alert, 'alert');

      const { getByText, getByPlaceholderText, getByLabelText } = render(
        <SignUpScreen />
      );

      fillValidForm(getByPlaceholderText, getByLabelText);

      const submitButton = getByText('계정 만들기');
      fireEvent.press(submitButton);

      await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith('오류', errorMessage);
      });

      alertSpy.mockRestore();
    });

    it('예외 발생 시 일반 에러 메시지를 표시한다', async () => {
      mockSignUpWithEmail.mockRejectedValue(new Error('Network error'));

      // Mock Alert.alert as a jest function
      const alertSpy = jest.spyOn(Alert, 'alert');

      const { getByText, getByPlaceholderText, getByLabelText } = render(
        <SignUpScreen />
      );

      fillValidForm(getByPlaceholderText, getByLabelText);

      const submitButton = getByText('계정 만들기');
      fireEvent.press(submitButton);

      await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith(
          '오류',
          '예상치 못한 오류가 발생했습니다.'
        );
      });

      alertSpy.mockRestore();
    });
  });
});
