import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';
export default defineConfig({base:'/DresS/',plugins:[react(),VitePWA({
registerType:'prompt',includeAssets:['*.png','LICENSE.txt','NOTICE.txt'],
manifest:{id:'/DresS/',name:'DresS · Il tuo guardaroba',short_name:'DresS',lang:'it',start_url:'/DresS/',scope:'/DresS/',display:'standalone',background_color:'#f6f5f0',theme_color:'#183c35',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]},
workbox:{maximumFileSizeToCacheInBytes:4000000,globPatterns:['**/*.{js,mjs,css,html,png,txt,webmanifest}'],runtimeCaching:[{urlPattern:/^https:\/\/staticimgly.com\//,handler:'CacheFirst',options:{cacheName:'dress-model-v1',cacheableResponse:{statuses:[200]}}}]}
})],build:{chunkSizeWarningLimit:1500}});
