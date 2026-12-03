
import './css/help.css';
import'./css/index.css';
import searchIcon from './assets/icons/search.svg';
import wordAttach from './assets/icons/word.svg'
import Header from './header';

import Footer from './footer';

function HelpUs(){
    return(

    <div className="about-parent">

        <Header/>
        
        <div className='about-search'>
            <button className="about-search-button">
                <img className="about-search-icon" src={searchIcon} alt=""/>
            </button>
            <input className='about-search-area' type="text" placeholder='Search for articles...'/>
        </div>

        <div className='about-cards'>

            <div className="card one">
                <div className='card-title'>
                    <h1>
                        I have lost something!
                    </h1>
                </div> 
                <p> 
                    <a href="#">
                    ''Here you will find relevant articles that will help you recover your lost item.''
               
                        <img className='word-attach' src={wordAttach} alt="" />
                    </a>
                </p>
            </div>

             <div className="card one">
                <div className='card-title'>
                    <h1>
                       I have found something!
                    </h1>
                </div> 
                <p> 
                    <a href="#">
                        ''Find relevant articles on how to register a found item and ensure that the owner can retrieve it.''
                        <img className='word-attach' src={wordAttach} alt="" />
                       
                    </a>
                    
                </p>
                
            </div>
            
            <div className="card one">
                {<div className='card-title'>
                    <h1>
                        Watch the concept!
                    </h1>
                </div>} 
              <iframe width="400px" className='video-clip' src="https://www.youtube.com/embed/CnZjgsgYVjc" title="How Lost and Found Works: Reuniting You with Your Items" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
            </div>
           
          <Footer/>          
        </div>

    </div>

      

    );
}

export default  HelpUs;