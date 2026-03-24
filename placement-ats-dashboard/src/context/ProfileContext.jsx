import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const ProfileContext = createContext();

export const ProfileProvider = ({ children }) => {
    const [profile, setProfile] = useState(null);

    const fetchProfile = async () => {
        try {
            const res = await api.get("/student/profile");
            setProfile(res.data);
        } catch (err) {
            console.error("Profile fetch failed", err);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('access');
        if (token) {
            fetchProfile();
        }
    }, []);

    return (
        <ProfileContext.Provider value={{ profile, setProfile, fetchProfile }}>
            {children}
        </ProfileContext.Provider>
    );
};

export const useProfile = () => useContext(ProfileContext);