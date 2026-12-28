import './InfoBar.css'

const InfoBar = ({ itemCount, pageNumber, totalPages, onPageChange }) => {
  const isFirst = pageNumber === 1
  const isLast = pageNumber === totalPages

  return (
    <div className="info-bar">
      {itemCount > 0 && (
        <>
          <button onClick={() => onPageChange(1)} disabled={isFirst}>{'<<'}</button>
          <button onClick={() => onPageChange(pageNumber - 1)} disabled={isFirst}>{'<'}</button>

          <span>Page {pageNumber} of {totalPages}, {itemCount} items</span>

          <button onClick={() => onPageChange(pageNumber + 1)} disabled={isLast}>{'>'}</button>
          <button onClick={() => onPageChange(totalPages)} disabled={isLast}>{'>>'}</button>
        </>
      )}
    </div>
  )
}

export default InfoBar