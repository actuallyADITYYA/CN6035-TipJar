import dynamic from 'next/dynamic';
import { Default } from 'components/layouts/Default';

const Profile = dynamic(() => import('components/templates/profile/Profile'), { ssr: false });

const ProfilePage = () => {
  return (
    <Default pageName="Profile">
      <Profile />
    </Default>
  );
};

export default ProfilePage;
