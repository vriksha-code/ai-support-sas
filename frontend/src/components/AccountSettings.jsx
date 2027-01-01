import { useEffect, useState } from "react";

import {
    User,
    LockKeyhole,
    Bell,
    Save
} from "lucide-react";

import toast from "react-hot-toast";


const inputClass = `
    w-full border border-slate-300
    rounded-xl px-4 py-3 mt-2
    outline-none focus:ring-2
    focus:ring-indigo-500
`;


function Field({ label, ...props }) {

    return (

        <label className="block">

            <span className="text-sm font-medium">
                {label}
            </span>

            <input
                className={inputClass}
                {...props}
            />

        </label>

    );
}


export default function AccountSettings({

    api,
    endpoint,
    isAgent = false,
    onProfileSaved,
     onPasswordChanged

}) {

    const [tab, setTab] = useState("profile");

    const [profile, setProfile] = useState(null);

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    const [retry, setRetry] = useState(0);

    const [form, setForm] = useState({

        name: "",
        email: "",
        currentPassword: ""

    });

    const [password, setPassword] = useState({

        currentPassword: "",
        newPassword: "",
        confirmPassword: ""

    });

    const [preferences, setPreferences] = useState({

        timezone: "Asia/Kolkata",
        emailNotifications: true

    });


    const tabs = [

        {
            id: "profile",
            label: "Profile",
            icon: User
        },

        {
            id: "security",
            label: "Security",
            icon: LockKeyhole
        },

        ...(!isAgent ? [{

            id: "preferences",
            label: "Preferences",
            icon: Bell

        }] : [])

    ];


    // Fetch existing profile

    useEffect(() => {

        let ignore = false;

        const fetchProfile = async () => {

            try {

                setLoading(true);
                setError("");

                const { data } = await api.get(
                    `${endpoint}/profile`
                );

                if (ignore) return;

                const account = isAgent
                    ? data.agent
                    : data.user;

                setProfile(account);

                setForm({

                    name: account.name,
                    email: account.email,
                    currentPassword: ""

                });

                if (account.preferences) {
                    setPreferences(account.preferences);
                }

            } catch (error) {

                if (!ignore) {

                    setError(
                        error.response?.data?.message ||
                        "Unable to load profile"
                    );

                }

            } finally {

                if (!ignore) setLoading(false);

            }

        };

        fetchProfile();

        return () => {
            ignore = true;
        };

    }, [api, endpoint, isAgent, retry]);


    const syncAccount = async (account) => {

        try {

            await onProfileSaved?.(account);

        } catch {

            toast.error(
                "Saved. Refresh the page to update your dashboard."
            );

        }

    };


    // Update profile

    const handleProfileUpdate = async (e) => {

        e.preventDefault();

        try {

            setSaving(true);

            const { data } = await api.patch(

                `${endpoint}/profile`,

                form

            );

            const updated = isAgent
                ? data.agent
                : data.user;

            setProfile(updated);

            setForm({

                name: updated.name,
                email: updated.email,
                currentPassword: ""

            });

            toast.success(data.message);

            await syncAccount(updated);

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to update profile"
            );

        } finally {

            setSaving(false);

        }

    };


    // Change password

    const handlePasswordChange = async (e) => {

        e.preventDefault();

        if (
            password.newPassword !==
            password.confirmPassword
        ) {

            return toast.error(
                "Passwords do not match"
            );

        }

        if (
            password.newPassword.length < 15 ||
            new TextEncoder().encode(
                password.newPassword
            ).length > 72
        ) {

            return toast.error(
                "Use at least 15 characters and at most 72 bytes"
            );

        }

        try {

            setSaving(true);

            const { data } = await api.patch(

                `${endpoint}/password`,

                password

            );

            toast.success(data.message);

            setPassword({

                currentPassword: "",
                newPassword: "",
                confirmPassword: ""

            });
           

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to change password"
            );

        } finally {

            setSaving(false);

        }

    };


    // Save preferences

    const handlePreferencesUpdate = async (e) => {

        e.preventDefault();

        try {

            setSaving(true);

            const { data } = await api.patch(

                `${endpoint}/preferences`,

                preferences

            );

            setProfile(data.user);

            setPreferences(data.user.preferences);

            toast.success(data.message);

            await syncAccount(data.user);

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to save preferences"
            );

        } finally {

            setSaving(false);

        }

    };


    if (loading) {

        return (
            <div className="p-6">
                Loading account settings...
            </div>
        );

    }


    if (error) {

        return (

            <div className="bg-red-50 p-5 rounded-xl">

                <p className="text-red-600">
                    {error}
                </p>

                <button
                    onClick={() => setRetry(n => n + 1)}
                    className="mt-3 text-indigo-600 font-medium"
                >
                    Try again
                </button>

            </div>

        );

    }


    const emailChanged =
        form.email.trim().toLowerCase() !== profile.email;


    const saveButton = (label) => (

        <button

            type="submit"

            disabled={saving}

            className="flex items-center justify-center
                gap-2 bg-indigo-600 hover:bg-indigo-700
                text-white rounded-xl px-5 py-3
                disabled:opacity-50"

        >

            <Save size={18} />

            {saving ? "Saving..." : label}

        </button>

    );


    return (

        <div className="max-w-4xl space-y-6">

            {/* Page heading */}

            <div>

                <h1 className="text-3xl font-bold text-slate-900">
                    Account Settings
                </h1>

                <p className="text-slate-500 mt-2">
                    Manage your profile and account security.
                </p>

            </div>


            {/* Account information */}

            <div className="bg-white border border-slate-200
                rounded-2xl p-6 flex items-center gap-4">

                <div className="w-16 h-16 rounded-full
                    bg-indigo-100 text-indigo-700
                    flex items-center justify-center
                    text-2xl font-bold">

                    {profile.name?.charAt(0).toUpperCase()}

                </div>

                <div>

                    <h2 className="text-xl font-semibold">
                        {profile.name}
                    </h2>

                    <p className="text-slate-500">
                        {profile.email}
                    </p>

                    <p className="text-indigo-600 text-sm mt-1">

                        {isAgent
                            ? "Support Agent"
                            : "Company Owner"}

                    </p>

                </div>

            </div>


            {/* Navigation tabs */}

            <div className="flex flex-wrap gap-2
                border-b border-slate-200">

                {tabs.map((item) => {

                    const Icon = item.icon;

                    return (

                        <button

                            key={item.id}

                            disabled={saving}

                            onClick={() => setTab(item.id)}

                            className={`flex items-center
                                gap-2 px-4 py-3 font-medium
                                ${
                                    tab === item.id
                                    ? "text-indigo-600 border-b-2 border-indigo-600"
                                    : "text-slate-500"
                                }`}

                        >

                            <Icon size={18} />

                            {item.label}

                        </button>

                    );

                })}

            </div>


            {/* Profile tab */}

            {tab === "profile" && (

                <form

                    onSubmit={handleProfileUpdate}

                    className="bg-white border border-slate-200
                        rounded-2xl p-6 space-y-5"

                >

                    <h2 className="text-xl font-bold">
                        Personal Information
                    </h2>

                    <Field

                        label="Full name"

                        value={form.name}

                        required

                        autoComplete="name"

                        onChange={e => setForm({

                            ...form,
                            name: e.target.value

                        })}

                    />

                    <Field

                        label="Email address"

                        type="email"

                        value={form.email}

                        required

                        autoComplete="email"

                        onChange={e => setForm({

                            ...form,
                            email: e.target.value

                        })}

                    />

                    {emailChanged && (

                        <Field

                            label="Confirm email change with current password"

                            type="password"

                            value={form.currentPassword}

                            required

                            autoComplete="current-password"

                            onChange={e => setForm({

                                ...form,

                                currentPassword: e.target.value

                            })}

                        />

                    )}

                    {saveButton("Save Changes")}

                </form>

            )}


            {/* Security tab */}

            {tab === "security" && (

                <form

                    onSubmit={handlePasswordChange}

                    className="bg-white border border-slate-200
                        rounded-2xl p-6 space-y-5"

                >

                    <h2 className="text-xl font-bold">
                        Change Password
                    </h2>

                    <p className="text-sm text-slate-500">
                        Use a new password with at least
                        15 characters.
                    </p>

                    {[
                        ["currentPassword", "Current password"],
                        ["newPassword", "New password"],
                        ["confirmPassword", "Confirm new password"]

                    ].map(([key, label]) => (

                        <Field

                            key={key}

                            label={label}

                            type="password"

                            required

                            autoComplete={
                                key === "currentPassword"
                                    ? "current-password"
                                    : "new-password"
                            }

                            value={password[key]}

                            onChange={e => setPassword({

                                ...password,

                                [key]: e.target.value

                            })}

                        />

                    ))}

                    {saveButton("Change Password")}

                </form>

            )}


            {/* Owner preferences tab */}

            {!isAgent && tab === "preferences" && (

                <form

                    onSubmit={handlePreferencesUpdate}

                    className="bg-white border border-slate-200
                        rounded-2xl p-6 space-y-5"

                >

                    <h2 className="text-xl font-bold">
                        Account Preferences
                    </h2>

                    <Field

                        label="Timezone"

                        placeholder="Asia/Kolkata"

                        required

                        value={preferences.timezone}

                        onChange={e => setPreferences({

                            ...preferences,

                            timezone: e.target.value

                        })}

                    />

                    <p className="text-xs text-slate-500">
                        Examples: Asia/Kolkata, UTC,
                        Europe/London
                    </p>

                    <label className="flex items-center
                        justify-between gap-4 border
                        border-slate-200 rounded-xl p-4">

                        <div>

                            <p className="font-medium">
                                Email notifications
                            </p>

                            <p className="text-sm text-slate-500">
                                Saved preference for future
                                email notifications.
                            </p>

                        </div>

                        <input

                            type="checkbox"

                            className="w-5 h-5 accent-indigo-600"

                            checked={
                                preferences.emailNotifications
                            }

                            onChange={e => setPreferences({

                                ...preferences,

                                emailNotifications:
                                    e.target.checked

                            })}

                        />

                    </label>

                    {saveButton("Save Preferences")}

                </form>

            )}

        </div>

    );

}