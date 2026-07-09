import React from "react";
import Logo from "../assets/SE-logo.png"
import { Link, useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import auth from "../utils/auth";

function Header() {
    const navigate = useNavigate();
    const isAuth = auth.isAuthenticated();

    function handleLogout() {
        auth.removeToken();
        navigate('/login');
        window.location.reload();
    }
    return(
        <div className="flex items-center justify-between top-4 fixed w-[80vw] h-[50px] bg-gray-600/10 z-50 left-1/2 transform -translate-x-1/2 rounded-2xl backdrop-blur-sm">
            <div className="ml-4">
                <img src={Logo} className="w-[65px]" />
            </div>

            <Navbar />

            <div className="flex items-center gap-3 mr-4">
                {isAuth ? (
                    <button onClick={handleLogout} className="text-sm px-3 py-1 rounded-md bg-red-400 text-white font-semibold hover:bg-red-700">Logout</button>
                ) : (
                    <>
                        <Link to="/login" className="text-sm px-3 py-1 rounded-md bg-blue-500 text-white font-semibold hover:bg-blue-700">Login</Link>
                        <Link to="/signup" className="text-sm px-3 py-1 rounded-md border border-blue-600 text-blue-600 font-semibold hover:bg-blue-50">Signup</Link>
                    </>
                )}

                <a href="#How" >
                    <p className="text-sm px-3 py-1 flex justify-center items-center rounded-sm bg-blue-500 text-white font-bold hover:scale-110 transition-all duration-300 hover:cursor-pointer">LEARN MORE</p>
                </a>
            </div>
        </div>
    );
}

export default Header