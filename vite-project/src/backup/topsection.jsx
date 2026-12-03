
import './css/main.css'
import backpic from  './assets/imgs/bgimg.jpg'
import SearchApp from './searchapp.jsx';
import HelpUs from './help.jsx';
import Footer from './footer.jsx';
import Header from './header.jsx';
import './css/header.css'



function Top() {
  return (
    
    <div className='top-content'>
        <img className='back-pic' src={backpic} alt="" />
        <div >
               <Header/>
             
        </div>

        <div  className="main-content">
          
            <div className="top-middle">
                <p className="catch-phrase">
                  We've created <strong> 1,000 </strong> happy losers!
                </p>
                <hr />
                <p className="main-slogan">
                    UCUFL reunites campus friends with Lost & Found property
                </p>
                
            </div>

        </div>
         <div className='search-content'>
              <SearchApp/>
              <Footer/>
            </div>
    </div>
);
}

export default Top;