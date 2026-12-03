
import './css/searchapp.css';
import magnifyIcon from  './assets/icons/search.svg';
import VoicesearchIcon from  './assets/icons/voice-search-icon.svg';

function SearchApp(){
    return(

    <div className='search-parent'>
        <div className="area-search">
            <input className="search-box" type="text" placeholder="Search lost items"/>
              <button className="search-button">
                  <img className="search-icon" src={magnifyIcon} alt=""/>
                  
              </button>
            <button 
                className="found-btn">
                I've found something!
            </button>
        </div>
    </div>

      

    );
}

export default  SearchApp;