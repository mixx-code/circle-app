import { ThreadContext } from "@/context/ThreadContext";
import { useContext } from "react"

export const useThread = () => {
    const context = useContext(ThreadContext)
    if (!context) {
        throw new Error("useThread must bu used with in an AuthProvider");
        
    }
    return context
}