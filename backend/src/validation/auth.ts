import Joi from "joi";

export interface User {
    username: string;
    full_name: string;
    email: string;
    password: string;
}

export interface userLogin {
    identifier: string
    password: string
}

export const registerSchema = Joi.object<User>({
    username: Joi.string().min(2).max(50).required().messages({
        "string.min": "minimal nama harus 2 karakter",
        "string.max": "maksimal nama 50 karakter",
        "any.required": "username harus diisi",
    }),
    full_name: Joi.string().min(2).max(50).required().messages({
        "string.min": "minimal nama harus 2 karakter",
        "string.max": "maksimal nama 50 karakter",
        "any.required": "full name harus diisi",
    }),
    email: Joi.string().email().required().messages({
        "string.email": "masukan email yang valid",
        "any.required": "email harus diisi"
    }),
    password: Joi.string().min(6).max(12).required().messages({
        "string.min": "minimal password harus 6 karakter",
        "string.max": "maksimal password 12 karakter",
        "any.required": "password harus diisi",
    }),
});


export const loginSchema = Joi.object<userLogin>({
    identifier: Joi.string().required().messages({
        "string.email": "masukan email yang valid",
        "any.required": "email harus diisi"
    }),
    password: Joi.string().min(6).max(12).required().messages({
        "string.min": "minimal password harus 6 karakter",
        "string.max": "maksimal password 12 karakter",
        "any.required": "password harus diisi",
    })
});
