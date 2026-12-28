const {contextBridge,ipcRenderer:i}=require('electron');
contextBridge.exposeInMainWorld('pv',{envia:m=>i.send('visao',m),arquivos:()=>i.invoke('visao-arquivos')});
