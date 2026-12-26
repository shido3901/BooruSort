import './index.css'
import Searchbar from './components/Searchbar.jsx'
import { createRoot } from 'react-dom/client'
import { Profiles, ProfilePage } from './components/Profiles.jsx'
import { ImportMediaButton, ImportMediaPage } from './components/ImportMedia.jsx'
import ViewMedia from './components/ViewMedia'
import  TagList  from './components/taglist.jsx'
import React, { useState } from 'react';
import MediaViewer from './components/MediaViewer.jsx'
import InfoBar from './components/InfoBar.jsx'

const App = () => {

  const isProfileWindow = window.location.hash === '#profiles'

  if (window.location.hash.startsWith('#viewer/')) {
  return <MediaViewer fileId={Number(window.location.hash.split('/')[1])} />
}
  const [currentPage, setCurrentPage] = useState('view-media')
  const [files, setFiles] = useState([])

  if (isProfileWindow) {
    return <ProfilePage />
  }

  const showFiles = (newFiles) => {
    setFiles(newFiles)
    setCurrentPage('view-media')
  }


  return (
    <div className="app">
      <div className="left-panel">
        <div className="panel top-left"><Profiles /></div>
          
        <div className="panel bottom-left"><TagList onSelect={showFiles} /></div>
      </div>
      <div className="right-panel">
        <div className="panel top-right">
          <ImportMediaButton setPage={setCurrentPage} />
          <Searchbar onSelect={showFiles}/>
         </div>
        <div className="panel middle-right" id="middle-panel">
          {currentPage === 'view-media' && <ViewMedia files={files} />}
          {currentPage === 'import-page' && <ImportMediaPage />}
        </div>
        <div className="panel bottom-right"><InfoBar itemCount={files.length} /></div>
      </div>
    </div>
  );
};

const container = document.getElementById("root");
const root = createRoot(container);

root.render(<App />);