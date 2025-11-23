import { ImageUp, X } from "lucide-react"
import { Button } from "./ui/button"
import { useRef, useState, useEffect } from "react"
import { useThread } from "@/hooks/useThread"

interface FormThreadProps {
    image: string | null
    onImageSelect?: (file: File | null) => void
}

const FormThread = (props: FormThreadProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const [selectedImage, setSelectedImage] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [content, setContent] = useState("")

    const { createThread, loading } = useThread()

    const pp = props.image 
  ? `http://localhost:3000${props.image}`
  : 'https://placehold.co/70';

  console.log("ini pp: ", pp)

    // Auto resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto"
            textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 400) + "px"
        }
    }, [content])

    // Handle klik icon ImageUp
    const handleImageClick = () => {
        fileInputRef.current?.click()
    }

    // Handle file selection
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            setSelectedImage(file)

            // Create preview URL
            const previewUrl = URL.createObjectURL(file)
            setImagePreview(previewUrl)

            // Notify parent component
            if (props.onImageSelect) {
                props.onImageSelect(file)
            }
        }
    }

    // Remove selected image
    const handleRemoveImage = () => {
        setSelectedImage(null)
        setImagePreview(null)

        // Reset file input
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }

        // Notify parent component
        if (props.onImageSelect) {
            props.onImageSelect(null)
        }
    }

    // Handle post thread
    const handlePost = async () => {
        if (!content.trim()) {
            alert("Thread harus berisi teks")
            return
        }

        try {
            // Panggil createThread dari context
            await createThread(content.trim(), selectedImage)

            // Reset form setelah berhasil
            setContent("")
            setSelectedImage(null)
            setImagePreview(null)

            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }

            // Reset textarea height
            if (textareaRef.current) {
                textareaRef.current.style.height = "auto"
            }

            

            console.log("Thread berhasil diposting!")

        } catch (error) {
            console.error("Gagal memposting thread:", error)
            alert("Gagal memposting thread. Silakan coba lagi.")
        }
    }

    // Handle key press untuk keyboard shortcut (Ctrl+Enter)
    const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.ctrlKey && e.key === 'Enter') {
            handlePost()
        }
    }

    return (
        <div className="flex flex-col">
            <div className="flex items-start px-5 gap-5 mt-7">
                <img className="rounded-full w-12 h-12 object-cover" src={pp} alt="Profile" />

                <div className="flex-1">
                    <textarea
                        ref={textareaRef}
                        maxLength={200}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        onKeyDown={handleKeyPress}
                        className="
                            w-full 
                            border-0 
                            placeholder:text-2xl 
                            focus:outline-none 
                            focus:ring-0 
                            focus:border-b
                            resize-none
                            min-h-[70px]
                            max-h-[400px]
                            overflow-y-auto
                            text-xl
                            leading-relaxed
                            bg-transparent
                        "
                        placeholder="What is happening?!"
                        required
                    />

                    {/* Image preview */}
                    {imagePreview && (
                        <div className="relative mt-4 max-w-md">
                            <img
                                src={imagePreview}
                                alt="Preview"
                                className="rounded-lg w-full h-auto max-h-64 object-cover"
                            />
                            <button
                                type="button"
                                onClick={handleRemoveImage}
                                className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1 hover:bg-opacity-70 disabled:opacity-50"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between px-5 mt-4">
                <div className="flex items-center gap-4">
                    {/* Hidden file input */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                    />

                    {/* Image upload icon */}

                    {/* Character count */}
                    <span className={`text-sm ${content.length > 200 ? 'text-red-500' : 'text-gray-500'}`}>
                        {content.length}/200
                    </span>
                </div>
                <div className="flex items-center gap-5">

                    <button
                        type="button"
                        onClick={handleImageClick}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ImageUp size={30} color="green" />
                    </button>
                    <Button
                        onClick={handlePost}
                        className="bg-green-800 hover:bg-green-900 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {loading ? "Posting..." : "Post"}
                    </Button>
                </div>

            </div>
        </div>
    )
}

export default FormThread