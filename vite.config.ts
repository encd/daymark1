import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],build:{target:'esnext',sourcemap:false},server:{host:'0.0.0.0',port:5173},resolve:{alias:{'@':path.resolve(__dirname,'./src'),'@project/components':path.resolve(__dirname,'../../packages/components')}}});
