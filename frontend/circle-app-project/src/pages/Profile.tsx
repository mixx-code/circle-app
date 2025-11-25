import { useAuth } from "@/hooks/useAuth";
import { Camera, Image } from "lucide-react";
import { useEffect, useState } from "react";

export interface ProfileData {
    id: number;
    username: string;
    name: string;
    avatar: string;
    cover_photo: string;
    bio: string;
    follower_count: number;
    following_count: number;
}

const Profile = () => {
    const { dataProfile, profile, editProfile } = useAuth();
    const [formData, setFormData] = useState<ProfileData>({
        id: dataProfile?.id || 0,
        username: dataProfile?.username || '',
        name: dataProfile?.name || '',
        avatar: dataProfile?.avatar || '',
        cover_photo: dataProfile?.cover_photo || '',
        bio: dataProfile?.bio || '',
        follower_count: dataProfile?.follower_count || 0,
        following_count: dataProfile?.following_count || 0
    });
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [removeCoverFlag, setRemoveCoverFlag] = useState(false);
    const [removeAvatarFlag, setRemoveAvatarFlag] = useState(false);

    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Load profile data when component mounts
    useEffect(() => {
        profile();
    }, [profile]);

    console.log("dataProfile: ", dataProfile);

    useEffect(() => {
        if (dataProfile) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setFormData({
                id: dataProfile.id || 0,
                username: dataProfile.username || '',
                name: dataProfile.name || '',
                avatar: dataProfile.avatar || '',
                cover_photo: dataProfile.cover_photo || '',
                bio: dataProfile.bio || '',
                follower_count: dataProfile.follower_count || 0,
                following_count: dataProfile.following_count || 0
            });
        }
    }, [dataProfile]);

    // Handle input changes
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Fungsi handle cover change
    // Fungsi handle cover change - SIMPAN FILE OBJECT
    const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setCoverFile(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                setFormData(prev => ({
                    ...prev,
                    cover_photo: result
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    // Fungsi handle avatar change - SIMPAN FILE OBJECT
    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAvatarFile(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                setFormData(prev => ({
                    ...prev,
                    avatar: result
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    // Fungsi handle remove cover
    const handleRemoveCover = () => {
        setCoverFile(null);
        setFormData(prev => ({ ...prev, cover_photo: '' }));
        setPreviewImage(null);

        // 🔥 TAMBAHKAN STATE UNTUK TRACK REMOVE COVER
        setRemoveCoverFlag(true);
    };
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log("✅ handleSubmit DIPANGGIL");

        setSaving(true);
        setMessage({ type: '', text: '' });

        try {
            const formDataToSend = new FormData();

            // Append text fields
            formDataToSend.append('username', formData.username);
            formDataToSend.append('name', formData.name);
            formDataToSend.append('bio', formData.bio);

            // 🔥 HANDLE AVATAR - Lebih Sederhana
            if (avatarFile) {
                formDataToSend.append('avatar', avatarFile);
            } else if (removeAvatarFlag) {
                formDataToSend.append('avatar', ''); // Kirim string kosong untuk remove
            }

            // 🔥 HANDLE COVER PHOTO - Lebih Sederhana  
            if (coverFile) {
                formDataToSend.append('cover_photo', coverFile);
            } else if (removeCoverFlag) {
                formDataToSend.append('cover_photo', ''); // Kirim string kosong untuk remove
            }

            console.log("📤 Submitting form data...");

            // 🔥 PANGGIL editProfile 
            editProfile(formDataToSend as unknown as ProfileData);

            setMessage({ type: 'success', text: 'Profile updated successfully!' });

            // Reset states setelah berhasil
            setAvatarFile(null);
            setCoverFile(null);
            setRemoveCoverFlag(false);
            setRemoveAvatarFlag(false);

        } catch (error) {
            console.error('Error updating profile:', error);
            setMessage({
                type: 'error',
                text: 'Failed to update profile'
            });
        } finally {
            setSaving(false);
        }
    };


    if (!dataProfile) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading profile...</p>
                </div>
            </div>
        );
    }
    return (
        <div className="min-h-screen text-white">
            <div className="max-w-2xl mx-auto px-4 py-8">
                {/* Alert Message */}
                {message.text && (
                    <div className={`mb-6 p-4 rounded-lg ${message.type === 'success'
                        ? 'bg-green-900/50 border border-green-700 text-green-400'
                        : 'bg-red-900/50 border border-red-700 text-red-400'
                        }`}>
                        {message.text}
                    </div>
                )}

                {/* Profile Card */}
                <div className="bg-[#1A1A1A] rounded-2xl border border-gray-800 overflow-hidden">
                    <form
                        onSubmit={handleSubmit}
                    >
                        {/* Cover Photo */}
                        <div className="relative h-48 bg-gradient-to-r from-blue-500 to-purple-600">
                            {formData.cover_photo ? (
                                <div className="w-full h-full relative">
                                    <img
                                        src={formData.cover_photo}
                                        alt="Cover"
                                        className="w-full h-full object-cover"
                                    />
                                    {/* Preview Overlay - Selalu tampil di atas cover photo */}
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200">
                                        <div className="flex flex-col items-center">
                                            <Image />
                                            <span className="text-white text-sm font-medium">Preview Cover Photo</span>
                                        </div>
                                    </div>
                                </div>
                            ) : previewImage ? (
                                // Tampilkan preview gambar yang dipilih
                                <div className="w-full h-full relative">
                                    <img
                                        src={previewImage}
                                        alt="Cover Preview"
                                        className="w-full h-full object-cover"
                                    />
                                    {/* Preview Info */}
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                        <div className="flex flex-col items-center">
                                            <Image />
                                            <span className="text-white text-sm font-medium">Preview</span>
                                            <p className="text-white/70 text-xs mt-1">New cover photo</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                // Tampilan default ketika belum ada cover photo
                                <div className="w-full h-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                                    <span className="text-white/70 text-lg">Cover Photo</span>
                                </div>
                            )}

                            {/* Cover Photo Upload */}
                            <label className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white px-4 py-2 rounded-full text-sm font-medium cursor-pointer transition-all duration-200 backdrop-blur-sm">
                                {formData.cover_photo || previewImage ? 'Change Cover' : 'Add Cover'}
                                <input
                                    type="file"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleCoverChange}
                                />
                            </label>

                            {/* Remove Cover Button - Muncul hanya jika ada cover photo atau preview */}
                            {(formData.cover_photo || previewImage) && (
                                <button
                                    type="button"
                                    onClick={handleRemoveCover}
                                    className="absolute top-4 right-32 bg-red-600/50 hover:bg-black/70 text-white px-4 py-2 rounded-full text-sm font-medium cursor-pointer transition-all duration-200 backdrop-blur-sm mr-5"
                                >
                                    Remove
                                </button>
                            )}

                            {/* Avatar Overlay */}
                            <div className="absolute -bottom-12 left-6">
                                <div className="relative">
                                    <div className="w-24 h-24 rounded-full border-4 border-[#1A1A1A] bg-gray-600 overflow-hidden">
                                        {formData.avatar ? (
                                            <img
                                                src={formData.avatar}
                                                alt="Profile"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gray-600 flex items-center justify-center">
                                                <span className="text-white text-xl font-bold">
                                                    {formData.name?.charAt(0)?.toUpperCase() || 'U'}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Avatar Upload */}
                                    <label className="absolute -bottom-1 -right-1 bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full cursor-pointer transition-colors duration-200 border-2 border-[#1A1A1A]">
                                        <Camera />
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={handleAvatarChange}
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Form Content */}
                        <div className="pt-16 px-6 pb-6">
                            <div className="grid grid-cols-1 gap-6">
                                {/* Full Name */}
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-gray-400 mb-3">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-[#2A2A2A] border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-white placeholder-gray-500"
                                        placeholder="Enter your full name"
                                    />
                                </div>

                                {/* Username */}
                                <div>
                                    <label htmlFor="username" className="block text-sm font-medium text-gray-400 mb-3">
                                        Username
                                    </label>
                                    <input
                                        type="text"
                                        id="username"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-[#2A2A2A] border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-white placeholder-gray-500"
                                        placeholder="Enter your username"
                                    />
                                </div>

                                {/* Bio */}
                                <div>
                                    <label htmlFor="bio" className="block text-sm font-medium text-gray-400 mb-3">
                                        Bio
                                    </label>
                                    <textarea
                                        id="bio"
                                        name="bio"
                                        value={formData.bio}
                                        onChange={handleInputChange}
                                        rows={2}
                                        className="w-full px-4 py-3 bg-[#2A2A2A] border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-white placeholder-gray-500 resize-none"
                                        placeholder="Tell us about yourself..."
                                        maxLength={50}
                                    />
                                    <p className="mt-2 text-sm text-gray-500 text-right">
                                        {formData.bio.length}/50 characters
                                    </p>
                                </div>

                                {/* Stats */}
                                <div className="grid grid-cols-2 gap-4 p-4 bg-[#2A2A2A] rounded-xl">
                                    <div className="text-center">
                                        <div className="text-xl font-bold text-white">{formData.follower_count}</div>
                                        <div className="text-sm text-gray-400">Followers</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-xl font-bold text-white">{formData.following_count}</div>
                                        <div className="text-sm text-gray-400">Following</div>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-800">
                                <button
                                    type="button"
                                    onClick={() => {
                                        // Reset preview jika ada
                                        setPreviewImage(null);
                                        window.history.back();
                                    }}
                                    className="px-6 py-3 border border-gray-700 text-gray-300 rounded-xl hover:bg-gray-800 transition-colors duration-200 font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        // Jika ada preview image, set sebagai cover photo baru
                                        if (previewImage) {
                                            setFormData(prev => ({ ...prev, cover_photo: previewImage }));
                                            setPreviewImage(null);
                                        }
                                        handleSubmit(e); // Uncomment ini untuk submit sebenarnya
                                    }}
                                    className="px-6 py-3 bg-white text-black rounded-xl hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 font-medium flex items-center cursor-pointer"
                                >
                                    {saving ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Saving...
                                        </>
                                    ) : (
                                        'Save Changes'
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile
