import { App } from '@/components/App';
import { listFiles } from './actions/getFiles';

export default async function Home() {
	const files = await listFiles();

	return <App files={files} />;
}
