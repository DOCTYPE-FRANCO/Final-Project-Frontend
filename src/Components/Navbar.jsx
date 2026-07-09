import React from "react";
import { Link } from "react-router-dom";

function Navbar(){
    return(
        <div>
            <ul className="md:flex flex-row gap-10 hidden">
                <Link to="/">
                    <p className="font-bold hover:text-gray-700 hover:cursor-pointer">HOME</p>
                </Link>
                <Link to="/election">
                    <p className="font-bold hover:text-gray-700 hover:cursor-pointer">ELECTION</p>
                </Link>
                <Link to="/contact">
                    <p className="font-bold hover:text-gray-700 hover:cursor-pointer">CONTACT DEVELOPER</p>
                </Link>
            </ul>
        </div>
    );
}

export default Navbar;