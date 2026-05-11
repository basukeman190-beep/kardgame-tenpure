import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages デプロイ時にリポジトリ名に合わせてベースパスを変更すること
// 例: 'https://<user>.github.io/kardgame-tenpure/' で公開する場合は '/kardgame-tenpure/'
export default defineConfig({
  plugins: [react()],
  base: '/kardgame-tenpure/',
});
