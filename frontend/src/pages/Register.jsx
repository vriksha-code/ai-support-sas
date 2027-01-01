
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bot } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

export default function Register() {

    const { register } = useAuth();

    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (form.password !== form.confirmPassword) {
            return toast.error("Passwords do not match");
        }

        if (form.password.length < 8) {
            return toast.error(
                "Password must contain at least 8 characters"
            );
        }

        setLoading(true);

        try {

            await register(
                form.name,
                form.email,
                form.password
            );

            toast.success("Account created successfully");

            navigate("/login");

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Registration failed"
            );

        } finally {

            setLoading(false);

        }

    };

    const fields = [
        { name: "name", label: "Full name", type: "text" },
        { name: "email", label: "Email address", type: "email" },
        { name: "password", label: "Password", type: "password" },
        {
            name: "confirmPassword",
            label: "Confirm password",
            type: "password"
        }
    ];

    return (

        <div className="min-h-screen flex items-center justify-center bg-[#f7f8fa] p-5">
            <div className="bg-white rounded-2xl shadow-[0_12px_40px_rgba(15,23,42,0.06)] border border-slate-200 p-7 sm:p-9 w-full max-w-md">
                <div className="h-10 w-10 rounded-xl bg-slate-950 text-white flex items-center justify-center mb-6"><Bot size={20} /></div>
                <h1 className="text-[28px] font-semibold tracking-tight">Create your account</h1>
                <p className="text-sm text-slate-500 mt-2 mb-7">Start building your AI support workspace.</p>
                <form onSubmit={handleSubmit}
                    className="space-y-4">

                    {fields.map((field) => (

                        <div key={field.name}>

                            <label
                                htmlFor={field.name}
                                className="text-sm font-medium"
                            >
                                {field.label}
                            </label>

                            <input
                                id={field.name}
                                name={field.name}
                                type={field.type}
                                value={form[field.name]}
                                onChange={handleChange}
                                required
                                className="w-full border
                                    border-slate-200 rounded-xl
                                    px-4 py-3 mt-2 outline-none
                                    focus:border-indigo-500"
                            />

                        </div>

                    ))}

                    <button
                        disabled={loading}
                        className="w-full bg-indigo-600
                            text-white py-3 rounded-xl font-semibold"
                    >
                        {loading ? "Creating account..." : "Create account"}
                    </button>

                </form>

                <p className="text-center text-sm
                    text-slate-500 mt-6">

                    Already have an account?{" "}

                    <Link to="/login"
                        className="text-indigo-600 font-semibold">
                        Sign in
                    </Link>

                </p>

            </div>

        </div>

    );

}
