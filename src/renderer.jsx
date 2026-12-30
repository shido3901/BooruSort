import './index.css'
import { createRoot } from 'react-dom/client'
import { React,  useState } from 'react';

import { ImportMediaButton, ImportMediaPage } from './components/ImportMedia/ImportMedia.jsx'
import InfoBar from './components/InfoBar/InfoBar.jsx'
import MediaViewer from './components/MediaViewer/MediaViewer.jsx'
import { Profiles, ProfilePage } from './components/Profiles/Profiles.jsx'
import Searchbar from './components/Searchbar/Searchbar.jsx'
import  TagList  from './components/Taglist/Taglist.jsx'
import ViewMedia from './components/ViewMedia/ViewMedia.jsx'

const ITEMS_PER_PAGE = 25

const App = () => {

  const isProfileWindow = window.location.hash === '#profiles'

  if (window.location.hash.startsWith('#viewer/')) {
  return <MediaViewer fileId={Number(window.location.hash.split('/')[1])} />
}
  const [currentPage, setCurrentPage] = useState('view-media')
  const [files, setFiles] = useState([])
  const [pageNumber, setPageNumber] = useState(1)

  if (isProfileWindow) {
    return <ProfilePage />
  }

  const showFiles = (newFiles) => {
    setFiles(newFiles)
    setPageNumber(1) 
    setCurrentPage('view-media')
  }

  const totalPages = Math.max(1, Math.ceil(files.length / ITEMS_PER_PAGE))
  const start = (pageNumber - 1) * ITEMS_PER_PAGE
  const visibleFiles = files.slice(start, start + ITEMS_PER_PAGE) // page 1 is 0-24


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
          {currentPage === 'view-media' && <ViewMedia key={pageNumber} files={visibleFiles} />}
          {currentPage === 'import-page' && <ImportMediaPage />}
        </div>
        <div className="panel bottom-right">
            {currentPage === 'view-media' && (
              <InfoBar
                itemCount={files.length}
                pageNumber={pageNumber}
                totalPages={totalPages}
                onPageChange={setPageNumber}
              />
            )}
          </div>
      </div>
    </div>
  );
};

const container = document.getElementById("root");
const root = createRoot(container);

root.render(<App />);