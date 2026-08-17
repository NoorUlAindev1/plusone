app.controller("RegisterController", function ($scope) {

    $scope.step = 1;
    $scope.errorMessage = "";
    $scope.showPassword = false;
    $scope.showConfirmPassword = false;
    $scope.billing = "monthly";

    $scope.countryCodes = {
        Pakistan: "+92",
        Ireland: "+353",
        UAE: "+971",
        Other: "+__"
    };

    $scope.data = {
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
        businessName: "",
        phone: "",
        city: "",
        country: "Pakistan",
        businessType: "Restaurant",
        selectedPlan: "Growth",
        agreedToTerms: false
    };

    $scope.plans = [
        {
            name: "Starter",
            priceMonthly: "4,500",
            priceAnnual: "3,600",
            features: ["POS + tables + menu", "Basic reports", "KDS & kitchen printing", "1 branch"],
            popular: false,
            trial: true
        },
        {
            name: "Growth",
            priceMonthly: "9,500",
            priceAnnual: "7,600",
            features: ["Everything in Starter", "Inventory & suppliers", "Delivery integrations", "Up to 5 branches"],
            popular: true,
            trial: true
        },
        {
            name: "Pro",
            priceMonthly: "16,000",
            priceAnnual: "12,800",
            features: ["Everything in Growth", "Multi-branch reporting", "Priority support", "Unlimited branches"],
            popular: false,
            trial: true
        }
    ];

    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    $scope.goNext = function () {

        $scope.errorMessage = "";

        if ($scope.step === 1) {

            if (!$scope.data.fullName || !$scope.data.email || !$scope.data.password || !$scope.data.confirmPassword) {
                $scope.errorMessage = "Fill in every field to continue.";
                return;
            }

            if (!EMAIL_PATTERN.test($scope.data.email.trim())) {
                $scope.errorMessage = "Enter a valid email address.";
                return;
            }

            if ($scope.data.password.length < 8) {
                $scope.errorMessage = "Password must be at least 8 characters.";
                return;
            }

            if ($scope.data.password !== $scope.data.confirmPassword) {
                $scope.errorMessage = "Passwords do not match.";
                return;
            }

            $scope.step = 2;
            return;
        }

        if ($scope.step === 2) {

            if (!$scope.data.businessName || !$scope.data.phone || !$scope.data.city) {
                $scope.errorMessage = "Fill in every field to continue.";
                return;
            }

            $scope.step = 3;
            return;
        }
    };

    $scope.goBack = function () {
        $scope.errorMessage = "";
        if ($scope.step > 1) {
            $scope.step = $scope.step - 1;
        }
    };

    const SIGNUP_URL = "https://app.plusonehq.com/handi-ear/api/signup";

    $scope.isSubmitting = false;

    $scope.finish = function () {

    $scope.errorMessage = "";

    if (!$scope.data.agreedToTerms) {
        $scope.errorMessage = "Please agree to the Terms of Service and Privacy Policy.";
        return;
    }

    if ($scope.isSubmitting) {
        return;
    }

    const nameParts = $scope.data.fullName.trim().split(/\s+/);
    const firstName = nameParts.shift() || "";
    const lastName = nameParts.join(" ") || firstName;

    const dialCode = $scope.countryCodes[$scope.data.country] || "";
    const contact = dialCode + $scope.data.phone.replace(/\D/g, "").replace(/^0+/, "");

    const payload = {
        firstName: firstName,
        email: $scope.data.email.trim(),
        password: $scope.data.password,
        businessName: $scope.data.businessName,
        contact: contact,
        city: $scope.data.city,
        country: $scope.data.country,
        companyType: $scope.data.businessType,
        planCode: $scope.data.selectedPlan.toUpperCase(),
        billingInterval: $scope.billing === "monthly" ? "MONTHLY" : "ANNUAL",
        termsAccepted: $scope.data.agreedToTerms,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };

    $scope.isSubmitting = true;

    fetch(SIGNUP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
        .then(function (response) {
            return response.text().then(function (rawText) {
                let body = {};
                try { body = JSON.parse(rawText); } catch (e) { /* not JSON */ }
                if (!response.ok) {
                    throw new Error(body.message || rawText || "Signup failed. Please try again.");
                }
                return body;
            });
        })
        .then(function (result) {

            const summaryData = {
                fullName: $scope.data.fullName,
                email: $scope.data.email,
                businessName: $scope.data.businessName,
                phone: contact,
                city: $scope.data.city,
                country: $scope.data.country,
                businessType: $scope.data.businessType,
                plan: $scope.data.selectedPlan,
                billing: $scope.billing
            };

            // localStorage fail ho sakta hai (private mode / storage disabled)
            // isay try/catch mein wrap karo taake ye silently pura flow na rok de
            try {
                localStorage.setItem("plusone_registration", JSON.stringify(summaryData));
            } catch (storageErr) {
                console.error("localStorage save failed:", storageErr);
                // fallback: sessionStorage try karo
                try {
                    sessionStorage.setItem("plusone_registration", JSON.stringify(summaryData));
                } catch (e2) {
                    console.error("sessionStorage bhi fail ho gaya:", e2);
                }
            }

            // redirect ko current page ke folder ke relative rakho, absolute na banao
            // taake environment (localhost/staging/prod) har jaga kaam kare
            window.location.href = "summary.html";
        })
        .catch(function (err) {
            console.error("Signup/redirect error:", err);
            $scope.$apply(function () {
                $scope.errorMessage = err.message || "Something went wrong. Please try again.";
                $scope.isSubmitting = false;
            });
        });
};

});