import { useEffect, useState } from "react";

export function useSearch<T> (value: T, delay: number){
    const [debounceValue, setDebounceValue] = useState(value)
    useEffect(()=>{
        const handler = setTimeout(()=> setDebounceValue(value), delay)
        return () => clearTimeout(handler)
    }, [value, delay])

    return debounceValue
}