import { useState, useRef, useEffect, useMemo } from "react";
import { BiChevronDown, BiSearch, BiX, BiChevronLeft, BiCreditCard } from "react-icons/bi";
import { useNavigate } from "react-router-dom";
import { Spinner, toast } from "@heroui/react";
import { useQueryClient } from "@tanstack/react-query";
import useEmailBundles, {
    type IEmailBundle,
    type IEmailAutoPaySettings,
} from "../../hooks/settings/useEmailBundles";
import StripePaymentForm from "../common/stripePaymentForm";
import { formatNumber } from "../../config/numberFormat";
import { URLS } from "../../utils/urls";

interface Country {
    name: string;
    code: string;
    flagSvg: React.ReactNode;
}

interface SmsOption {
    count: number;
    rate: number;
    price: number;
}

interface SenderIdOption {
    id: string;
    label: string;
    price: number;
}

interface ProcessedEmailBundle {
    id: string;
    credits: number;
    amount: number;
    rate: number;
    label: string;
}

// 🌍 Vector SVG Flags for crisp cross-platform rendering
const FlagUS = () => (
    <svg className="w-8 h-5.5 rounded-xs shadow-xs shrink-0" viewBox="0 0 60 36">
        <rect width="60" height="36" fill="#b22234" />
        <path d="M0,2.77h60M0,8.31h60M0,13.85h60M0,19.38h60M0,24.92h60M0,30.46h60" stroke="#fff" strokeWidth="2.77" />
        <rect width="24" height="19.4" fill="#3c3b6e" />
        <g fill="#fff">
            <circle cx="3" cy="2.5" r="0.7" /><circle cx="9" cy="2.5" r="0.7" /><circle cx="15" cy="2.5" r="0.7" /><circle cx="21" cy="2.5" r="0.7" />
            <circle cx="6" cy="5" r="0.7" /><circle cx="12" cy="5" r="0.7" /><circle cx="18" cy="5" r="0.7" />
            <circle cx="3" cy="7.5" r="0.7" /><circle cx="9" cy="7.5" r="0.7" /><circle cx="15" cy="7.5" r="0.7" /><circle cx="21" cy="7.5" r="0.7" />
            <circle cx="6" cy="10" r="0.7" /><circle cx="12" cy="10" r="0.7" /><circle cx="18" cy="10" r="0.7" />
            <circle cx="3" cy="12.5" r="0.7" /><circle cx="9" cy="12.5" r="0.7" /><circle cx="15" cy="12.5" r="0.7" /><circle cx="21" cy="12.5" r="0.7" />
            <circle cx="6" cy="15" r="0.7" /><circle cx="12" cy="15" r="0.7" /><circle cx="18" cy="15" r="0.7" />
            <circle cx="3" cy="17.5" r="0.7" /><circle cx="9" cy="17.5" r="0.7" /><circle cx="15" cy="17.5" r="0.7" /><circle cx="21" cy="17.5" r="0.7" />
        </g>
    </svg>
);

const FlagUK = () => (
    <svg className="w-8 h-5.5 rounded-xs shadow-xs shrink-0" viewBox="0 0 60 36">
        <clipPath id="uk-clip">
            <rect width="60" height="36" />
        </clipPath>
        <g clipPath="url(#uk-clip)">
            <rect width="60" height="36" fill="#012169" />
            <path d="M0,0 L60,36 M60,0 L0,36" stroke="#fff" strokeWidth="6" />
            <path d="M0,0 L60,36 M60,0 L0,36" stroke="#c8102e" strokeWidth="4" />
            <path d="M30,0 v36 M0,18 h60" stroke="#fff" strokeWidth="10" />
            <path d="M30,0 v36 M0,18 h60" stroke="#c8102e" strokeWidth="6" />
        </g>
    </svg>
);

const FlagCA = () => (
    <svg className="w-8 h-5.5 rounded-xs shadow-xs shrink-0" viewBox="0 0 60 36">
        <rect width="15" height="36" fill="#d80027" />
        <rect x="15" width="30" height="36" fill="#fff" />
        <rect x="45" width="15" height="36" fill="#d80027" />
        <path d="M30 9l2 6h5l-4 4 1 6-4-4-4 4 1-6-4-4h5z" fill="#d80027" />
    </svg>
);

const FlagAU = () => (
    <svg className="w-8 h-5.5 rounded-xs shadow-xs shrink-0" viewBox="0 0 60 36">
        <rect width="60" height="36" fill="#00008b" />
        <rect width="30" height="18" fill="#012169" />
        <path d="M0,0 L30,18 M30,0 L0,18" stroke="#fff" strokeWidth="3" />
        <path d="M15,0 v18 M0,9 h30" stroke="#c8102e" strokeWidth="2.5" />
        <circle cx="45" cy="20" r="2.5" fill="#fff" />
        <circle cx="52" cy="12" r="1.5" fill="#fff" />
        <circle cx="50" cy="27" r="1.5" fill="#fff" />
        <circle cx="38" cy="26" r="1.5" fill="#fff" />
        <circle cx="15" cy="27" r="3" fill="#fff" />
    </svg>
);

const FlagBE = () => (
    <svg className="w-8 h-5.5 rounded-xs shadow-xs shrink-0" viewBox="0 0 60 36">
        <rect width="20" height="36" fill="#000" />
        <rect x="20" width="20" height="36" fill="#ffd90c" />
        <rect x="40" width="20" height="36" fill="#ed2939" />
    </svg>
);

const FlagNG = () => (
    <svg className="w-8 h-5.5 rounded-xs shadow-xs shrink-0" viewBox="0 0 60 36">
        <rect width="20" height="36" fill="#008751" />
        <rect x="20" width="20" height="36" fill="#fff" />
        <rect x="40" width="20" height="36" fill="#008751" />
    </svg>
);

const FlagGH = () => (
    <svg className="w-8 h-5.5 rounded-xs shadow-xs shrink-0" viewBox="0 0 60 36">
        <rect width="60" height="12" fill="#ce1126" />
        <rect y="12" width="60" height="12" fill="#fcd116" />
        <rect y="24" width="60" height="12" fill="#006b3f" />
        <polygon points="30,14 32,19.5 37,19.5 33,22.5 34.5,27.5 30,24.5 25.5,27.5 27,22.5 23,19.5 28,19.5" fill="#000" />
    </svg>
);

const COUNTRIES: Country[] = [
    { name: "United States", code: "US", flagSvg: <FlagUS /> },
    { name: "United Kingdom", code: "GB", flagSvg: <FlagUK /> },
    { name: "Canada", code: "CA", flagSvg: <FlagCA /> },
    { name: "Australia", code: "AU", flagSvg: <FlagAU /> },
    { name: "Belgium", code: "BE", flagSvg: <FlagBE /> },
    { name: "Nigeria", code: "NG", flagSvg: <FlagNG /> },
    { name: "Ghana", code: "GH", flagSvg: <FlagGH /> },
];

const SMS_OPTIONS: SmsOption[] = [
    { count: 500, rate: 0.04, price: 20 },
    { count: 1000, rate: 0.04, price: 40 },
    { count: 2000, rate: 0.035, price: 70 },
    { count: 5000, rate: 0.034, price: 170 },
    { count: 10000, rate: 0.033, price: 330 },
    { count: 20000, rate: 0.032, price: 640 },
];

const SENDER_ID_OPTIONS: SenderIdOption[] = [
    {
        id: "alphanumeric",
        label: "Alphanumeric Sender ID (your company)",
        price: 10,
    },
    {
        id: "dedicated",
        label: "Dedicated Local Virtual Number",
        price: 15,
    },
    {
        id: "shared",
        label: "Standard Shared Pool (System ID)",
        price: 0,
    },
];

const STRIPE_FEES: Record<string, { percentage: number; fixed: number }> = {
    gbp: { percentage: 0.015, fixed: 0.2 },
    usd: { percentage: 0.029, fixed: 0.3 },
    eur: { percentage: 0.015, fixed: 0.25 },
    aud: { percentage: 0.0175, fixed: 0.3 },
    cad: { percentage: 0.029, fixed: 0.3 },
    nzd: { percentage: 0.0265, fixed: 0.3 },
    default: { percentage: 0.0325, fixed: 0.3 },
};

const BASE_HIROEK_FEE = 1;

const formatEmailRate = (rate: number): string => {
    if (rate <= 0) return "0.00";
    if (rate < 0.01) {
        const fixed4 = rate.toFixed(4);
        const trimmed = parseFloat(fixed4).toString();
        return trimmed.includes(".") && trimmed.split(".")[1].length < 3
            ? rate.toFixed(3)
            : trimmed;
    }
    return rate.toFixed(2);
};

export default function SmsEmailCredits() {
    const queryClient = useQueryClient();

    // 🌐 Consume API Endpoints
    const {
        useGetEmailBundles,
        usePurchaseEmailBundle,
        useGetEmailAutoPay,
        useCreateAutoPaySetupIntent,
        useUpdateEmailAutoPay,
        useDeleteEmailAutoPay,
    } = useEmailBundles();

    const { data: bundlesApiData, isLoading: isLoadingBundles } = useGetEmailBundles({
        bundlesType: "active",
    });

    const purchaseBundleMutation = usePurchaseEmailBundle();

    const { data: autoPayApiData, isLoading: isLoadingAutoPay } = useGetEmailAutoPay();
    const createAutoPaySetupIntentMutation = useCreateAutoPaySetupIntent();
    const updateAutoPayMutation = useUpdateEmailAutoPay();
    const deleteAutoPayMutation = useDeleteEmailAutoPay();

    const autoPaySettings: IEmailAutoPaySettings | undefined =
        (autoPayApiData as any)?.data || autoPayApiData;

    const isAutoPayActive = Boolean(
        autoPaySettings?.status === "active" ||
        autoPaySettings?.enabled ||
        autoPaySettings?.active
    );
    const isAutoPayPaused = autoPaySettings?.status === "paused";

    // Process only data from the API endpoint (divide amount by 100 before displaying)
    const emailBundles: ProcessedEmailBundle[] = useMemo(() => {
        const rawList: IEmailBundle[] =
            bundlesApiData?.results ||
            (Array.isArray(bundlesApiData?.data)
                ? bundlesApiData.data.reverse()
                : (bundlesApiData?.data as any)?.results.reverse()) ||
            [];

        return rawList.map((item) => {
            const credits = item.credits || 0;
            const amount = item.amount;
            const rate = credits > 0 ? amount / credits : 0;
            return {
                id: item.id || item._id || "",
                credits,
                amount,
                rate,
                label: item?.name || "",
            };
        });
    }, [bundlesApiData]);

    // Selections (strictly initialised from endpoint)
    const [selectedEmail, setSelectedEmail] = useState<ProcessedEmailBundle | null>(null);
    const addSmsCredit = false // SMS hidden for now
    const [selectedCountry, setSelectedCountry] = useState<Country>(COUNTRIES[1]); // Default UK
    const [selectedSms, setSelectedSms] = useState<SmsOption>(SMS_OPTIONS[0]); // 500 SMS
    const [selectedSenderId, setSelectedSenderId] = useState<SenderIdOption>(SENDER_ID_OPTIONS[0]);

    // Update selectedEmail dynamically as soon as the endpoint returns bundles
    useEffect(() => {
        if (emailBundles.length > 0) {
            setSelectedEmail((prev) => {
                if (prev && emailBundles.some((b) => b.id === prev.id)) {
                    return prev;
                }
                return null;
            });
        } else {
            setSelectedEmail(null);
        }
    }, [emailBundles]);

    // Active dropdown state: 'email' | 'country' | 'sms' | 'sender' | null
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const [countrySearch, setCountrySearch] = useState("");

    // Stripe Checkout Modal
    const [stripeModal, setStripeModal] = useState<{
        isOpen: boolean;
        clientSecret: string;
        amount: number;
        subtotal?: number;
        serviceFee?: number;
        bundleId: string;
        bundleName: string;
    } | null>(null);

    // Auto Recharge Modal State
    const [showAutoRecharge, setShowAutoRecharge] = useState(false);
    const [autoRechargeEnabled, setAutoRechargeEnabled] = useState(false);
    const [autoPayBundleId, setAutoPayBundleId] = useState("");
    const [autoPayThreshold, setAutoPayThreshold] = useState("100");
    const [autoPayMonthlyLimit, setAutoPayMonthlyLimit] = useState("100");
    const [isAddingNewCard, setIsAddingNewCard] = useState(false);
    const [autoPaySetupSecret, setAutoPaySetupSecret] = useState<string | null>(null);

    // Synchronize auto recharge form state with current backend settings
    useEffect(() => {
        if (showAutoRecharge) {
            const active = Boolean(
                autoPaySettings?.status === "active" ||
                autoPaySettings?.enabled ||
                autoPaySettings?.active
            );
            setAutoRechargeEnabled(active);
            if (autoPaySettings?.bundleId) {
                setAutoPayBundleId(autoPaySettings.bundleId);
            } else if (emailBundles.length > 0 && !autoPayBundleId) {
                setAutoPayBundleId(emailBundles[0].id);
            }
            if (autoPaySettings?.threshold != null) {
                setAutoPayThreshold(autoPaySettings.threshold.toString());
            } else {
                setAutoPayThreshold("100");
            }
            if (autoPaySettings?.monthlyLimit != null) {
                setAutoPayMonthlyLimit((autoPaySettings.monthlyLimit / 100).toString());
            } else {
                setAutoPayMonthlyLimit("100");
            }
            if (autoPaySettings?.paymentMethodId) {
                setIsAddingNewCard(false);
            } else {
                setIsAddingNewCard(true);
            }
        }
    }, [showAutoRecharge, autoPaySettings, emailBundles]);

    // Helper to fetch setup intent secret for Stripe card input
    const handleInitSetupIntent = async () => {
        try {
            const res = await createAutoPaySetupIntentMutation.mutateAsync();
            const secret =
                res?.clientSecret ||
                res?.setupIntentSecret ||
                res?.paymentIntentSecret ||
                (res as any)?.data?.clientSecret ||
                (res as any)?.data?.setupIntentSecret;
            if (secret) {
                setAutoPaySetupSecret(secret);
            }
        } catch (err) {
            console.error("Failed to initialise setup intent", err);
        }
    };

    // When adding a new card is selected and we don't have a secret yet, initialise it
    useEffect(() => {
        if (showAutoRecharge && autoRechargeEnabled && isAddingNewCard && !autoPaySetupSecret) {
            handleInitSetupIntent();
        }
    }, [showAutoRecharge, autoRechargeEnabled, isAddingNewCard, autoPaySetupSecret]);

    // Handle saving / updating or disabling auto-pay
    const handleSaveAutoPaySettings = async (overridePaymentMethodId?: string) => {
        // Case 1: Disabling auto recharge
        if (!autoRechargeEnabled) {
            try {
                if (isAutoPayActive || autoPaySettings?.paymentMethodId) {
                    await deleteAutoPayMutation.mutateAsync();
                    toast.success("Auto recharge disabled");
                }
                setShowAutoRecharge(false);
            } catch (err) {
                console.error("Error disabling auto pay:", err);
            }
            return;
        }

        // Case 2: Enabling / Updating auto recharge
        if (!autoPayBundleId) {
            toast.danger("Please select an email bundle for auto recharge");
            return;
        }

        const thresholdNum = parseInt(autoPayThreshold, 10);
        if (isNaN(thresholdNum) || thresholdNum <= 0) {
            toast.danger("Please enter a valid credit threshold (greater than 0)");
            return;
        }

        const monthlyLimitNum = parseFloat(autoPayMonthlyLimit);
        if (isNaN(monthlyLimitNum) || monthlyLimitNum <= 0) {
            toast.danger("Please enter a valid monthly spending limit (greater than 0)");
            return;
        }

        const effectivePaymentMethodId =
            overridePaymentMethodId || autoPaySettings?.paymentMethodId;

        if (!effectivePaymentMethodId) {
            toast.danger("Please enter and authorize a card first");
            setIsAddingNewCard(true);
            if (!autoPaySetupSecret) {
                handleInitSetupIntent();
            }
            return;
        }

        try {
            await updateAutoPayMutation.mutateAsync({
                bundleId: autoPayBundleId,
                paymentMethodId: effectivePaymentMethodId,
                threshold: thresholdNum,
                monthlyLimit: Math.round(monthlyLimitNum * 100), // Converted to pence
            });
            toast.success("Auto recharge settings saved successfully");
            setShowAutoRecharge(false);
            setIsAddingNewCard(false);
        } catch (err) {
            console.error("Error updating auto pay:", err);
        }
    };

    // Click outside handler
    const dropdownRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setActiveDropdown(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Filtered countries for search
    const filteredCountries = COUNTRIES.filter((c) =>
        c.name.toLowerCase().includes(countrySearch.toLowerCase()),
    );

    // Service fee calculation state
    const [serviceFees, setServiceFees] = useState(0);

    // Calculations
    const emailCost = (selectedEmail?.amount || 0) / 100;
    const smsCost = addSmsCredit ? selectedSms.price : 0;
    const senderIdCost = addSmsCredit ? selectedSenderId.price : 0;
    const subtotal = emailCost;

    // Recalculate service fee whenever subtotal or currency changes
    useEffect(() => {
        if (subtotal <= 0) {
            setServiceFees(0);
            return;
        }

        const currency = "gbp";
        const stripeFee = STRIPE_FEES[currency] ?? STRIPE_FEES.default;
        const rate = 1;
        const hiroekFee = Math.round(BASE_HIROEK_FEE * rate * 100) / 100;

        const fee =
            Math.round(
                (hiroekFee +
                    subtotal * stripeFee.percentage +
                    stripeFee.fixed) *
                100,
            ) / 100;

        setServiceFees(fee);
    }, [subtotal]);

    const totalCredits = Math.round((subtotal + (subtotal > 0 ? serviceFees : 0)) * 100) / 100;

    /** 🛒 Handle Buy Now Click: Calls POST /api/email-bundles/purchase-bundle/{bundleId} */
    const handleBuyNow = async () => {
        if (!selectedEmail?.id) {
            toast.danger("Please select a valid email bundle");
            return;
        }

        try {
            const res = await purchaseBundleMutation.mutateAsync({
                bundleId: selectedEmail.id,
                credits: selectedEmail.credits,
                amount: selectedEmail.amount,
            });
            const clientSecret =
                res?.paymentIntentSecret ||
                res?.clientSecret ||
                res?.data?.paymentIntentSecret ||
                res?.data?.clientSecret;

            if (clientSecret) {
                setStripeModal({
                    isOpen: true,
                    clientSecret,
                    amount: totalCredits,
                    subtotal,
                    serviceFee: serviceFees,
                    bundleId: selectedEmail.id,
                    bundleName: selectedEmail.label,
                });
            } else {
                toast.success("Bundle purchase initialised successfully");
            }
        } catch (err: any) {
            console.error("Purchase error:", err);
            // toast error handled by mutation onError
        }
    };

    const navigate = useNavigate();

    /** 📊 Cost Breakdown Render Helper */
    const renderCostBreakdown = (isMobileInsideCard = false) => (
        <div className={`flex flex-col justify-between ${isMobileInsideCard ? "gap-6" : "min-h-115"}`}>
            <div>
                <h2 className="text-xl font-bold text-[#37137F] mb-6">
                    Cost breakdown
                </h2>

                <div className="flex flex-col gap-4">
                    {/* Email Cost */}
                    <div className="flex justify-between items-center text-sm">
                        <span className="font-bold text-gray-900">Email:</span>
                        <span className="font-bold text-gray-900">
                            {selectedEmail ? formatNumber(emailCost, "£") : "£0.00"}
                        </span>
                    </div>

                    {/* SMS Cost (if enabled) */}
                    {addSmsCredit && (
                        <div className="flex justify-between items-start text-sm">
                            <div className="flex flex-col">
                                <span className="font-bold text-gray-900">
                                    {selectedSms.count} SMS
                                </span>
                                <span className="text-xs text-gray-500 font-medium">
                                    £{selectedSms.rate} per SMS
                                </span>
                            </div>
                            <span className="font-bold text-gray-900">
                                {formatNumber(smsCost, "£")}
                            </span>
                        </div>
                    )}

                    {/* Alphanumeric Sender ID */}
                    {addSmsCredit && (
                        <div className="flex justify-between items-start text-sm">
                            <div className="flex flex-col leading-tight">
                                <span className="font-bold text-gray-900">
                                    Alphanumeric
                                </span>
                                <span className="font-bold text-gray-900">
                                    Sender ID
                                </span>
                            </div>
                            <span className="font-bold text-gray-900">
                                {senderIdCost > 0 ? formatNumber(senderIdCost, "£") : "Free"}
                            </span>
                        </div>
                    )}

                    {/* Service Fee */}
                    <div className="flex justify-between items-center text-sm pt-2">
                        <span className="font-bold text-emerald-600">
                            Service fee:
                        </span>
                        <span className="font-bold text-emerald-600">
                            {formatNumber(serviceFees, "£")}
                        </span>
                    </div>
                </div>
            </div>

            {/* Bottom: Estimated credits + Buy Now + Auto Recharge */}
            <div className={`flex flex-col gap-4 pt-6 ${isMobileInsideCard ? "" : "border-t border-gray-100 mt-6"}`}>
                <div>
                    <p className="text-xs font-medium text-gray-700">
                        Estimated credits required:
                    </p>
                    <h3 className="text-3xl sm:text-4xl font-extrabold text-emerald-600 mt-0.5">
                        {formatNumber(totalCredits, "£")}
                    </h3>
                    <p className="text-[11px] text-gray-500 mt-0.5 font-medium">
                        for all selected pay-as-you-go services
                    </p>
                </div>

                {/* Buy Now Button */}
                <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={purchaseBundleMutation.isPending || isLoadingBundles || !selectedEmail}
                    className="w-full py-3.5 sm:py-4 px-6 rounded-2xl bg-[#37137F] hover:bg-[#2c0f66] text-white font-bold text-sm sm:text-base transition duration-150 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                    {purchaseBundleMutation.isPending ? (
                        <>
                            <Spinner size="sm" color="current" />
                            <span>Initialising Purchase...</span>
                        </>
                    ) : (
                        "Buy now"
                    )}
                </button>

                {/* Auto Recharge Button */}
                <div className="pt-1">
                    <button
                        type="button"
                        onClick={() => setShowAutoRecharge(true)}
                        className="w-full py-2.5 px-4 rounded-xl border border-gray-200 hover:border-[#37137F] bg-gray-50/80 hover:bg-purple-50/40 text-xs sm:text-sm font-bold text-[#37137F] transition flex items-center justify-between cursor-pointer"
                    >
                        <span className="flex items-center gap-1.5">
                            <svg className="w-4 h-4 text-[#37137F]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            Auto Recharge
                        </span>
                        {isLoadingAutoPay ? (
                            <Spinner size="sm" color="current" />
                        ) : isAutoPayActive ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                                Active
                            </span>
                        ) : isAutoPayPaused ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">
                                Paused
                            </span>
                        ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-200 text-gray-600">
                                Disabled
                            </span>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="w-full flex flex-col items-center py-4 sm:py-6 px-3 sm:px-6">
            {/* Optional Back to Settings */}
            <div className="w-full max-w-4xl hidden lg:flex items-center justify-start mb-3">
                <button
                    type="button"
                    onClick={() => navigate("/dashboard/settings?tab=profile")}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#37137F] transition cursor-pointer"
                >
                    <BiChevronLeft size={18} />
                    <span>Back to Settings</span>
                </button>
            </div>

            {/* Header */}
            <div className="text-center mb-6 sm:mb-8">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#37137F] tracking-tight">
                    Purchase Email Credit
                </h1>
                <p className="text-xs sm:text-sm font-medium text-gray-700 mt-1">
                    Select Your Email Volume
                </p>
            </div>

            {/* Main Content Area: 2 Columns on Desktop, Unified / Stacked on Mobile */}
            <div
                ref={dropdownRef}
                className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
                {/* 👈 LEFT COLUMN: Configuration Cards */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                    {/* Card 1: Email Volume & Add SMS Toggle */}
                    <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xs border border-gray-100 flex flex-col gap-4 relative">
                        {/* Email Volume Select Tag with Placeholder */}
                        <div className="relative">
                            <select
                                value={selectedEmail?.id || ""}
                                onChange={(e) => {
                                    const bundle = emailBundles.find((b) => b.id === e.target.value);
                                    setSelectedEmail(bundle || null);
                                }}
                                disabled={isLoadingBundles || emailBundles.length === 0}
                                className="w-full border border-gray-900 rounded-xl px-4 py-3.5 sm:px-5 sm:py-4 bg-white text-sm sm:text-base font-bold text-gray-900 focus:outline-hidden focus:border-[#37137F] focus:ring-1 focus:ring-[#37137F] transition cursor-pointer appearance-none pr-11 disabled:opacity-60 shadow-xs"
                            >
                                <option value="" disabled>
                                    {isLoadingBundles ? "Loading email bundles..." : "Select your email volume"}
                                </option>
                                {emailBundles.map((opt) => {
                                    const formattedRate = formatEmailRate(opt.rate);
                                    const displayLabel = opt.label
                                        ? `${opt.label}`
                                        : `${opt.credits.toLocaleString()} Emails (£${formattedRate} per mail)`;
                                    return (
                                        <option key={opt.id} value={opt.id} className="text-gray-900 font-medium py-2">
                                            {displayLabel}
                                        </option>
                                    );
                                })}
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-900">
                                <BiChevronDown size={24} />
                            </div>
                        </div>

                        {/* Helper Subtext */}
                        <p className="text-xs text-gray-700 text-center font-medium">
                            Flexible pay as you go plan.
                        </p>
                    </div>

                    {/* Card 2: SMS Options (Destination, Volume, Sender ID) */}
                    {addSmsCredit && (
                        <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xs border border-gray-100 flex flex-col gap-5 animate-in fade-in duration-200">
                            {/* Mobile Section Header (Image 2) */}
                            <h2 className="text-base sm:text-lg font-bold text-[#37137F] lg:hidden">
                                Send SMS
                            </h2>

                            {/* 1. Destination Country */}
                            <div className="flex flex-col gap-1.5 relative">
                                <label className="text-xs font-bold text-gray-900">
                                    Select your destination country
                                </label>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveDropdown(
                                            activeDropdown === "country" ? null : "country",
                                        );
                                        setCountrySearch("");
                                    }}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between bg-white hover:border-gray-300 transition text-left cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        {selectedCountry.flagSvg}
                                        <span className="text-sm font-semibold text-gray-900">
                                            {selectedCountry.name}
                                        </span>
                                    </div>
                                    <BiChevronDown
                                        size={22}
                                        className={`text-gray-800 transition-transform ${activeDropdown === "country" ? "rotate-180" : ""
                                            }`}
                                    />
                                </button>

                                {/* 📌 Destination Country Popover (Matching Image 2) */}
                                {activeDropdown === "country" && (
                                    <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white rounded-2xl shadow-xl border border-gray-100/90 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                                        {/* Search Box with icon on right */}
                                        <div className="relative px-6 pt-4 pb-3 flex items-center">
                                            <input
                                                type="text"
                                                value={countrySearch}
                                                onChange={(e) => setCountrySearch(e.target.value)}
                                                placeholder="Search"
                                                className="w-full text-base font-medium text-gray-900 placeholder-[#8E8E93] focus:outline-hidden pr-8"
                                                autoFocus
                                            />
                                            <BiSearch
                                                size={22}
                                                className="text-[#8E8E93] absolute right-6 pointer-events-none"
                                            />
                                        </div>

                                        {/* Country List */}
                                        <div className="flex flex-col max-h-64 overflow-y-auto">
                                            {filteredCountries.length > 0 ? (
                                                filteredCountries.map((c) => {
                                                    const isSelected =
                                                        selectedCountry.code === c.code;
                                                    return (
                                                        <button
                                                            key={c.code}
                                                            type="button"
                                                            onClick={() => {
                                                                setSelectedCountry(c);
                                                                setActiveDropdown(null);
                                                            }}
                                                            className={`w-full flex items-center gap-4 px-6 py-3.5 transition text-left cursor-pointer ${isSelected
                                                                ? "bg-[#ECECEC]"
                                                                : "hover:bg-gray-50"
                                                                }`}
                                                        >
                                                            {c.flagSvg}
                                                            <span className="text-base font-semibold text-gray-900">
                                                                {c.name}
                                                            </span>
                                                        </button>
                                                    );
                                                })
                                            ) : (
                                                <p className="text-xs text-gray-500 text-center py-4">
                                                    No countries found
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* 2. SMS Volume */}
                            <div className="flex flex-col gap-1.5 relative">
                                <label className="text-xs font-bold text-gray-900">
                                    Select your SMS volume
                                </label>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveDropdown(
                                            activeDropdown === "sms" ? null : "sms",
                                        )
                                    }
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between bg-white hover:border-gray-300 transition text-left cursor-pointer"
                                >
                                    <span className="text-sm font-semibold text-gray-900">
                                        {selectedSms.count} SMS (£{selectedSms.rate} per SMS)
                                    </span>
                                    <BiChevronDown
                                        size={22}
                                        className={`text-gray-800 transition-transform ${activeDropdown === "sms" ? "rotate-180" : ""
                                            }`}
                                    />
                                </button>

                                {/* 📌 SMS Volume Popover (Matching Image 1) */}
                                {activeDropdown === "sms" && (
                                    <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white rounded-2xl shadow-xl border border-gray-100/90 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                                        <div className="flex flex-col max-h-72 overflow-y-auto">
                                            {SMS_OPTIONS.map((opt) => {
                                                const isSelected =
                                                    selectedSms.count === opt.count;
                                                return (
                                                    <button
                                                        key={opt.count}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedSms(opt);
                                                            setActiveDropdown(null);
                                                        }}
                                                        className={`w-full flex items-center px-6 py-3.5 transition text-left cursor-pointer ${isSelected
                                                            ? "bg-[#ECECEC]"
                                                            : "hover:bg-gray-50"
                                                            }`}
                                                    >
                                                        <span className="text-base font-bold text-gray-900">
                                                            {opt.count} SMS{" "}
                                                        </span>
                                                        <span className="text-base font-medium text-[#8E8E93] ml-1">
                                                            (£{opt.rate} per SMS)
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* 3. Get SMS Number / Sender ID */}
                            <div className="flex flex-col gap-1.5 relative">
                                <label className="text-xs font-bold text-gray-900">
                                    <span className="hidden lg:inline">Get SMS number</span>
                                    <span className="lg:hidden">Send SMS from</span>
                                </label>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveDropdown(
                                            activeDropdown === "sender" ? null : "sender",
                                        )
                                    }
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between bg-white hover:border-gray-300 transition text-left cursor-pointer"
                                >
                                    <span className="text-sm font-semibold text-gray-900 truncate">
                                        {selectedSenderId.label}
                                    </span>
                                    <BiChevronDown
                                        size={22}
                                        className={`text-gray-800 transition-transform shrink-0 ${activeDropdown === "sender" ? "rotate-180" : ""
                                            }`}
                                    />
                                </button>

                                {/* Sender ID Popover */}
                                {activeDropdown === "sender" && (
                                    <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white rounded-2xl shadow-xl border border-gray-100/90 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                                        <div className="flex flex-col">
                                            {SENDER_ID_OPTIONS.map((opt) => {
                                                const isSelected = selectedSenderId.id === opt.id;
                                                return (
                                                    <button
                                                        key={opt.id}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedSenderId(opt);
                                                            setActiveDropdown(null);
                                                        }}
                                                        className={`w-full flex items-center justify-between px-6 py-3.5 transition text-left cursor-pointer ${isSelected
                                                            ? "bg-[#ECECEC]"
                                                            : "hover:bg-gray-50"
                                                            }`}
                                                    >
                                                        <span className="text-sm sm:text-base font-semibold text-gray-900">
                                                            {opt.label}
                                                        </span>
                                                        <span className="text-xs font-bold text-[#37137F] shrink-0 ml-2">
                                                            {opt.price > 0 ? `£${opt.price}` : "Free"}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* 📱 On Mobile: Cost Breakdown is nested inside Card 2 (Matching Image 2) */}
                            <div className="w-full border-t border-gray-100 my-2 lg:hidden" />
                            <div className="lg:hidden">
                                {renderCostBreakdown(true)}
                            </div>
                        </div>
                    )}

                    {/* 📱 On Mobile: When SMS is disabled, render Cost Breakdown card below Card 1 */}
                    {!addSmsCredit && (
                        <div className="lg:hidden bg-white rounded-3xl p-6 sm:p-7 shadow-xs border border-gray-100">
                            {renderCostBreakdown(true)}
                        </div>
                    )}
                </div>

                {/* 👉 RIGHT COLUMN on Desktop: Cost Breakdown Card (Matching Image 1) */}
                <div className="hidden lg:flex lg:col-span-5 bg-white rounded-3xl p-7 shadow-xs border border-gray-100 flex-col justify-between min-h-115">
                    {renderCostBreakdown(false)}
                </div>
            </div>

            {/* 💳 Stripe Checkout Modal */}
            {stripeModal?.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 flex flex-col gap-4 shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-150">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    Complete Credit Purchase
                                </h3>
                                <p className="text-xs text-gray-500">
                                    {stripeModal.bundleName}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setStripeModal(null)}
                                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition"
                            >
                                <BiX size={24} />
                            </button>
                        </div>

                        {/* Total Highlight */}
                        <div className="bg-purple-50 border border-purple-100 rounded-xl p-3.5 flex flex-col gap-1.5 text-sm">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600">Total Amount:</span>
                                <span className="font-bold text-[#37137F] text-base">
                                    {formatNumber(stripeModal.amount, "£")}
                                </span>
                            </div>
                            {stripeModal.serviceFee != null && stripeModal.serviceFee > 0 && (
                                <div className="flex justify-between items-center text-xs text-gray-500 pt-1.5 border-t border-purple-100">
                                    <span>Includes service fee:</span>
                                    <span className="font-semibold text-gray-700">
                                        {formatNumber(stripeModal.serviceFee, "£")}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Stripe Elements Form */}
                        <div className="mt-2">
                            <StripePaymentForm
                                amount={stripeModal.amount}
                                intent={stripeModal.clientSecret}
                                id={stripeModal.bundleId}
                                type="email-bundle"
                                onSuccess={() => {
                                    setStripeModal(null);
                                    queryClient.invalidateQueries({ queryKey: [URLS.GET_EMAIL_BALANCE] });
                                    toast.success("Credits added successfully!");
                                }}
                                onCancel={() => setStripeModal(null)}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* 🔄 Auto Recharge Settings Modal */}
            {showAutoRecharge && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
                    <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 flex flex-col gap-5 shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-150">
                        {/* Header */}
                        <div className="flex justify-between items-start border-b border-gray-100 pb-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="text-lg sm:text-xl font-bold text-[#37137F]">
                                        Auto Recharge Settings
                                    </h3>
                                    {isAutoPayActive ? (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                                            Active
                                        </span>
                                    ) : isAutoPayPaused ? (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">
                                            Paused
                                        </span>
                                    ) : (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-200 text-gray-600">
                                            Disabled
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    Automatically replenish email credits when your balance runs low.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowAutoRecharge(false)}
                                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition cursor-pointer"
                            >
                                <BiX size={22} />
                            </button>
                        </div>

                        {/* Paused Warning if applicable */}
                        {isAutoPayPaused && (
                            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 flex flex-col gap-1">
                                <span className="font-bold">Auto-pay is currently paused</span>
                                <span>{autoPaySettings?.pausedReason || "Monthly limit reached or card authorization issue. Updating settings will resume auto-pay."}</span>
                            </div>
                        )}

                        <div className="flex flex-col gap-4">
                            {/* Enable/Disable Toggle */}
                            <div className="flex items-center justify-between gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-200">
                                <div>
                                    <p className="text-sm font-bold text-gray-900">
                                        Enable Auto Recharge
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Top up credits automatically without campaign interruptions
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={autoRechargeEnabled}
                                    aria-label="Enable Auto Recharge"
                                    onClick={() => setAutoRechargeEnabled(!autoRechargeEnabled)}
                                    className={`w-11 h-6 shrink-0 rounded-full transition-colors relative inline-flex items-center p-0.5 cursor-pointer ${
                                        autoRechargeEnabled ? "bg-[#37137F]" : "bg-gray-300"
                                    }`}
                                >
                                    <span
                                        className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                            autoRechargeEnabled ? "translate-x-5" : "translate-x-0"
                                        }`}
                                    />
                                </button>
                            </div>

                            {/* Settings Form (Visible when enabled) */}
                            {autoRechargeEnabled && (
                                <div className="flex flex-col gap-4 animate-in fade-in duration-200">
                                    {/* 1. Recharge Bundle */}
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold text-gray-900">
                                            Recharge Bundle:
                                        </label>
                                        <div className="relative">
                                            <select
                                                value={autoPayBundleId}
                                                onChange={(e) => setAutoPayBundleId(e.target.value)}
                                                className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 bg-white text-sm font-semibold text-gray-900 focus:outline-hidden focus:border-[#37137F] appearance-none pr-9 cursor-pointer"
                                            >
                                                <option value="" disabled>
                                                    Select bundle to purchase
                                                </option>
                                                {emailBundles.map((b) => (
                                                    <option key={b.id} value={b.id}>
                                                        {b.label || `${b.credits.toLocaleString()} Emails (£${formatNumber(b.amount, "")})`}
                                                    </option>
                                                ))}
                                            </select>
                                            <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-gray-700">
                                                <BiChevronDown size={20} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* 2. Threshold */}
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex justify-between items-center">
                                            <label className="text-xs font-bold text-gray-900">
                                                Recharge When Balance Drops Below:
                                            </label>
                                            <span className="text-[11px] text-gray-500 font-medium">Credits</span>
                                        </div>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                min="1"
                                                step="10"
                                                value={autoPayThreshold}
                                                onChange={(e) => setAutoPayThreshold(e.target.value)}
                                                placeholder="e.g. 100"
                                                className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-gray-900 focus:outline-hidden focus:border-[#37137F]"
                                            />
                                            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-xs text-gray-400 font-medium">
                                                credits
                                            </div>
                                        </div>
                                        <p className="text-[11px] text-gray-500">
                                            Auto-recharge triggers whenever your balance falls below this threshold.
                                        </p>
                                    </div>

                                    {/* 3. Monthly Spending Cap */}
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex justify-between items-center">
                                            <label className="text-xs font-bold text-gray-900">
                                                Monthly Spending Cap (£):
                                            </label>
                                            {autoPaySettings?.spentThisMonth != null && (
                                                <span className="text-[11px] text-gray-500 font-medium">
                                                    Spent this month: {formatNumber(autoPaySettings.spentThisMonth / 100, "£")}
                                                </span>
                                            )}
                                        </div>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-sm text-gray-500 font-semibold">
                                                £
                                            </div>
                                            <input
                                                type="number"
                                                min="1"
                                                step="5"
                                                value={autoPayMonthlyLimit}
                                                onChange={(e) => setAutoPayMonthlyLimit(e.target.value)}
                                                placeholder="e.g. 100"
                                                className="w-full border border-gray-300 rounded-xl pl-8 pr-3.5 py-2.5 text-sm font-semibold text-gray-900 focus:outline-hidden focus:border-[#37137F]"
                                            />
                                        </div>
                                        <p className="text-[11px] text-gray-500">
                                            Maximum auto-recharge spend permitted in a single calendar month.
                                        </p>
                                    </div>

                                    {/* 4. Payment Method Selection */}
                                    <div className="flex flex-col gap-2 pt-1 border-t border-gray-100">
                                        <label className="text-xs font-bold text-gray-900">
                                            Payment Method:
                                        </label>

                                        {/* Saved Card Display */}
                                        {!isAddingNewCard && autoPaySettings?.card && (
                                            <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#37137F] flex items-center justify-center shrink-0">
                                                        <BiCreditCard size={22} />
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <p className="text-sm font-bold text-gray-900 capitalize">
                                                            {autoPaySettings.card.brand || "Card"} ending in {autoPaySettings.card.last4 || "••••"}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            Expires {autoPaySettings.card.expMonth}/{autoPaySettings.card.expYear}
                                                        </p>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsAddingNewCard(true);
                                                        if (!autoPaySetupSecret) {
                                                            handleInitSetupIntent();
                                                        }
                                                    }}
                                                    className="text-xs font-bold text-[#37137F] hover:underline cursor-pointer px-2 py-1"
                                                >
                                                    Change Card
                                                </button>
                                            </div>
                                        )}

                                        {/* New Card Section */}
                                        {isAddingNewCard && (
                                            <div className="flex flex-col gap-3 bg-gray-50/70 p-4 rounded-2xl border border-gray-200">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-xs font-bold text-gray-900">
                                                        Enter Card Details:
                                                    </span>
                                                    {autoPaySettings?.card && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setIsAddingNewCard(false)}
                                                            className="text-xs font-semibold text-[#37137F] hover:underline cursor-pointer"
                                                        >
                                                            Keep existing card
                                                        </button>
                                                    )}
                                                </div>

                                                {createAutoPaySetupIntentMutation.isPending || !autoPaySetupSecret ? (
                                                    <div className="flex items-center justify-center py-6 gap-2 text-sm text-gray-500">
                                                        <Spinner size="sm" color="current" />
                                                        <span>Preparing secure card form...</span>
                                                    </div>
                                                ) : (
                                                    <StripePaymentForm
                                                        intent={autoPaySetupSecret}
                                                        submitButtonText={
                                                            updateAutoPayMutation.isPending
                                                                ? "Saving Settings..."
                                                                : "Authorize Card & Enable Auto-Pay"
                                                        }
                                                        type="bundle"
                                                        onSuccess={async (result: any) => {
                                                            const pmId =
                                                                (typeof result?.payment_method === "string"
                                                                    ? result.payment_method
                                                                    : result?.payment_method?.id) ||
                                                                result?.paymentMethodId;
                                                            if (pmId) {
                                                                await handleSaveAutoPaySettings(pmId);
                                                            } else {
                                                                toast.danger("Could not find payment method from card authorization.");
                                                            }
                                                        }}
                                                        onCancel={() => {
                                                            if (autoPaySettings?.card) {
                                                                setIsAddingNewCard(false);
                                                            } else {
                                                                setShowAutoRecharge(false);
                                                            }
                                                        }}
                                                    />
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        {/* Only show bottom Save button if NOT currently in StripePaymentForm */}
                        {(!autoRechargeEnabled || !isAddingNewCard) && (
                            <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
                                {!autoRechargeEnabled ? (
                                    <button
                                        type="button"
                                        onClick={() => handleSaveAutoPaySettings()}
                                        disabled={deleteAutoPayMutation.isPending}
                                        className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                                    >
                                        {deleteAutoPayMutation.isPending ? (
                                            <>
                                                <Spinner size="sm" color="current" />
                                                <span>Disabling Auto Recharge...</span>
                                            </>
                                        ) : (
                                            "Disable Auto Recharge"
                                        )}
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => handleSaveAutoPaySettings()}
                                        disabled={updateAutoPayMutation.isPending}
                                        className="w-full py-3 rounded-xl bg-[#37137F] hover:bg-[#2c0f66] text-white text-sm font-bold transition shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                                    >
                                        {updateAutoPayMutation.isPending ? (
                                            <>
                                                <Spinner size="sm" color="current" />
                                                <span>Saving Settings...</span>
                                            </>
                                        ) : (
                                            "Save Auto Recharge Settings"
                                        )}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}