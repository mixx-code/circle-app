import { ReplyContext } from "@/context/ReplyContext";
import { useContext } from "react"

export const useReply = () => {
    const context = useContext(ReplyContext)
    if (!context) {
        throw new Error("useReply must bu used with in an AuthProvider");
        
    }
    return context
}