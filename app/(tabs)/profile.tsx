import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/hooks/useAuth';
import { useCurrentUserProfile } from '@/hooks/useUser';

interface ProfileSetting {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  hasArrow?: boolean;
}

export default function ProfileScreen() {
  const { signOut } = useAuth();
  const router = useRouter();
  const { data: userProfile } = useCurrentUserProfile();
  const supportSettings: ProfileSetting[] = [
    { id: 'contact', title: '문의하기', icon: 'mail-outline', hasArrow: true },
    {
      id: 'version',
      title: '앱 정보',
      icon: 'information-circle-outline',
      hasArrow: true,
    },
  ];

  const handleSettingPress = (item: ProfileSetting) => {
    if (item.id === 'contact') {
      Linking.openURL('mailto:minseok32@gmail.com');
    } else if (item.id === 'version') {
      router.push('/info');
    }
  };

  const renderSettingItem = (item: ProfileSetting) => (
    <TouchableOpacity
      key={item.id}
      onPress={() => handleSettingPress(item)}
      style={styles.settingItem}
    >
      <View style={styles.settingLeft}>
        <Ionicons color="#666" name={item.icon} size={24} />
        <Text style={styles.settingTitle}>{item.title}</Text>
      </View>
      <View style={styles.settingRight}>
        {item.hasArrow && (
          <Ionicons color="#ccc" name="chevron-forward" size={20} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />

      <ScrollView contentContainerStyle={styles.scrollView}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}></View>
          {userProfile && (
            <>
              <Text style={styles.userName}>{userProfile.display_name}</Text>
              <Text style={styles.userEmail}>{userProfile.email}</Text>
            </>
          )}
        </View>

        {/* Support Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>지원</Text>
          <View style={styles.settingsContainer}>
            {supportSettings.map((item) => renderSettingItem(item))}
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          onPress={async () => {
            try {
              await signOut();

              router.replace('/auth/login');
            } catch (error) {
              console.error('로그아웃 오류:', error);
            }
          }}
          style={styles.logoutButton}
        >
          <Ionicons color="#F44336" name="log-out-outline" size={20} />
          <Text style={styles.logoutText}>로그아웃</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    paddingBottom: 30,
  },
  profileHeader: {
    alignItems: 'center',
    backgroundColor: 'white',
    paddingVertical: 30,
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 20,
    marginBottom: 12,
  },
  settingsContainer: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  logoutText: {
    fontSize: 16,
    color: '#F44336',
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
