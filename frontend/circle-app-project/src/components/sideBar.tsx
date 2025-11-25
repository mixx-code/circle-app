import { Link, useNavigate } from "react-router-dom";
import { House, Search, UserRoundPen, UserRoundPlus } from 'lucide-react';
import { Button } from "./ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "./ui/alert-dialog";
import FormThread from "./formThread";
import { useThread } from "@/hooks/useThread";


const SideBar = () => {
    const { openForm, isOpenForm } = useThread()
    const { logout, token } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        if (!token) {
            navigate('/')
        }
    }, [token, navigate])

    // const handleOpen = () => {
    //     isOpen()
    // }


    return (
        <div className="flex flex-col justify-between items-center h-full py-6 box-border">
            <div className="w-full">
                <img className="w-52" src="../../public/images/circle-app.png" alt="" />
                <div className="flex flex-col p-10 gap-3 box-border">
                    <div className="flex items-center gap-2">
                        <House size={35} />
                        <Link className="text-2xl" to='/home'>Home</Link>
                    </div>
                    <div className="flex items-center gap-2">
                        <Search size={35} />
                        <Link className="text-2xl" to='/home/search'>Search</Link>
                    </div>
                    <div className="flex items-center gap-2">
                        <UserRoundPlus size={35} />
                        <Link className="text-2xl" to='/home/follows'>Follows</Link>
                    </div>
                    <div className="flex items-center gap-2">
                        <UserRoundPen size={35} />
                        <Link className="text-2xl" to='/home/profile'>Profile</Link>
                    </div>
                    <AlertDialog open={openForm} onOpenChange={isOpenForm}>
                        <AlertDialogTrigger asChild>
                            <Button className="bg-green-800 rounded-full cursor-pointer">Create Post</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="alert-dialog">
                            <AlertDialogHeader>
                                {/* ✅ Title tersembunyi */}
                                    <AlertDialogTitle>Create New Thread</AlertDialogTitle>
                                {/* ✅ Description tersembunyi */}
                                    <AlertDialogDescription>
                                        Masukan apa yang sedang kamu pikirkan
                                    </AlertDialogDescription>
                                <FormThread image="https://placehold.co/70" />
                            </AlertDialogHeader>
                            <AlertDialogFooter className="flex items-start w-20">
                                <AlertDialogCancel className="text-black">Cancel</AlertDialogCancel>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>
            <Button variant={"destructive"} className="w-[50%] cursor-pointer" onClick={logout}>
                Logout
            </Button>
        </div>
    );
}

export default SideBar;