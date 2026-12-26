import './InfoBar.css'

const ITEMS_PER_PAGE = 25

const InfoBar = ({ itemCount, currentPage = 1 }) => {
  const totalPages = Math.max(1, Math.ceil(itemCount / ITEMS_PER_PAGE))

    return (
        <div className="info-bar">
            {itemCount > 0 && (
            <span>Page {currentPage} of {totalPages}, {itemCount} items</span>
            )}
        </div>
    )
}

export default InfoBar