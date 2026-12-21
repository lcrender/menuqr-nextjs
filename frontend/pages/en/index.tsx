import type { GetServerSideProps } from 'next';
import HomeLanding from '../../components/HomeLanding';
import { loadLandingSsrData, type LandingSsrData } from '../../lib/landing-ssr-data';

export const getServerSideProps: GetServerSideProps<LandingSsrData> = async () => {
  const data = await loadLandingSsrData('GLOBAL');
  return { props: data };
};

export default function LandingEnPage(props: LandingSsrData) {
  return <HomeLanding region="EN" {...props} />;
}
