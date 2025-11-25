import CardProfile from "@/components/cardProfile";
import CardSuggested from "@/components/cardSuggested";
import SideBar from "@/components/sideBar";
import { Outlet } from "react-router-dom";

const Home = () => {
    return (
        <div className="flex w-full h-screen box-border gap-5">
            <div className="flex-1 border-r border-r-white h-full">
                <SideBar />
            </div>
            <div className="flex-4 scroll max-h-screen overflow-x-hidden ini-scroll">
                <Outlet />
            </div>
            <div className="flex-2 flex flex-col gap-5 border-l border-l-white p-2.5">
                <CardProfile />
                <CardSuggested />
            </div>
        </div>
    );
}

export default Home;