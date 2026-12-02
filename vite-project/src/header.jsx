
import './css/header.css'
import uculogo from './assets/ucu_logo.png';
import { Link } from 'react-router-dom';

function Header(){
    return(
        
       <div className='header-main'>
            <div>
                <div className="ourlogo">
                    <div className="div-logo">
                        <img className='imglogo' src={uculogo} alt="" />
                    </div>
                </div>  
            </div>
            <div className='app-title'>
                    <strong><u>
                        UCU Campus
                        </u></strong><br/>
                        Lost and Found App
                    </div>

            <div className="sidebar">
                <div className="sidebar-link">
                    
                    <div><Link to="/">Home</Link></div>
                </div>
                <div className="sidebar-link">
                    
                    <div><Link to="/help">About</Link></div>
                </div>
                <div className="sidebar-link">
                    
                    <div><Link to="/login">Login Here</Link></div>
                </div>
                <div className="sidebar-link">
                    
                    <div>Our Policy</div>
                </div>
                
            </div>

        </div>


    )
}

export default  Header;

