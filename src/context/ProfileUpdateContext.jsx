import { createContext, useContext, useEffect, useState } from "react";
import { getLocalStorageItem, removeLocalStorageItem } from "../utils/LocalStorageUtils";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = getLocalStorageItem("userData");
        if (storedUser) {
            setUser(storedUser);
        }
    }, []);

    const updateUser = (updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem("userData", JSON.stringify(updatedUser));
    };

    const logout = () => {
        setUser(null);
        removeLocalStorageItem('userData')
        removeLocalStorageItem('access_token')
        localStorage.clear();
    };

    return (
        <AuthContext.Provider value={{ user, updateUser, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
