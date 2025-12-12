/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "./ui/select";
import { Label } from "./ui/label";
import { ChevronLeft, ChevronRight, Calendar, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * KPI_MAP maps the human-facing label to dataset column names (ALL CAPS).
 * Adjust column names here if your dataset uses slightly different names.
 */
const KPI_MAP: Record<string, any> = {
  // ------------------------ YTD OVERALL ------------------------
  "Adjusted Serviced CV (YTD)": {
    value: "ADJUSTED_CV_YTD",
    rank: "ADJUSTED_CV_YTD_RANK",
    top: "TOP_ADJUSTED_CV_YTD",
  },
  "Projected PCT (YTD)": {
    value: "PROJECTED_PCT_YTD",
    rank: "PROJECTED_PCT_YTD_RANK",
    top: "TOP_PROJECTED_PCT_YTD",
  },
  "24+ Month % (YTD)": {
    value: "PCT_24_MO_YTD",
    rank: "PCT_24_MO_YTD_RANK",
    top: "TOP_PCT_24_MO_YTD",
  },
  "12 Month % (YTD)": {
    value: "PCT_12_MO_YTD",
    rank: "PCT_12_MO_YTD_RANK",
    top: "TOP_PCT_12_MO_YTD",
  },

  // ------------------------ OVERALL ------------------------
  "Adjusted Serviced CV (Week)": {
    value: "ADJUSTED_CV",
    rank: "ADJUSTED_CV_RANK",
    top: "TOP_ADJUSTED_CV",
    prior_value: "PREV_ADJUSTED_CV",
    prior_rank: "PREV_ADJUSTED_CV_RANK",
  },
  "Serviced Accounts": {
    value: "ACCOUNTS_SERVICED",
    // Rank does NOT exist (N/A in sheet)
    prior_value: "PREV_ACCOUNTS_SERVICED",
  },

  // ------------------------ EFFORT ------------------------
  "Days Knocked": {
    value: "DAYS_KNOCKED",
    rank: "DAYS_KNOCKED_RANK",
    top: "TOP_DAYS_KNOCKED",
    prior_value: "PREV_DAYS_KNOCKED_PER_REP",
    prior_rank: "PREV_DAYS_KNOCKED_PER_REP_RANK",
  },
  "DMs per Day": {
    value: "DMS_PER_DAY",
    rank: "DMS_PER_DAY_RANK",
    top: "TOP_DMS_PER_DAY",
    prior_value: "PREV_DMS_PER_DAY_PER_REP",
    prior_rank: "PREV_DMS_PER_DAY_PER_REP_RANK",
  },
  "Avg First Knock (Weekday)": {
    value: "FIRST_KNOCK_WEEKDAY_CONVERTED",
    rank: "FIRST_KNOCK_WEEKDAY_RANK",
    top: "TOP_FIRST_KNOCK_WEEKDAY",
    prior_value: "PREV_FIRST_KNOCK_WEEKDAY_CONVERTED",
    prior_rank: "PREV_FIRST_KNOCK_WEEKDAY_RANK",
  },
  "Avg Last Knock (Weekday)": {
    value: "LAST_KNOCK_WEEKDAY_CONVERTED",
    rank: "LAST_KNOCK_WEEKDAY_RANK",
    top: "TOP_LAST_KNOCK_WEEKDAY",
    prior_value: "PREV_LAST_KNOCK_WEEKDAY_CONVERTED",
    // FIX: Your sheet incorrectly had Prev_Last_Knock_Saturday_Rank here.
    prior_rank: "PREV_LAST_KNOCK_WEEKDAY_RANK",
  },
  "Avg First Knock (Sat)": {
    value: "FIRST_KNOCK_SATURDAY_CONVERTED",
    rank: "FIRST_KNOCK_SATURDAY_RANK",
    top: "TOP_FIRST_KNOCK_SATURDAY",
    prior_value: "PREV_FIRST_KNOCK_SATURDAY_CONVERTED",
    prior_rank: "PREV_FIRST_KNOCK_SATURDAY_RANK",
  },
  "Avg Last Knock (Sat)": {
    value: "LAST_KNOCK_SATURDAY_CONVERTED",
    rank: "LAST_KNOCK_SATURDAY_RANK",
    top: "TOP_LAST_KNOCK_SATURDAY",
    prior_value: "PREV_LAST_KNOCK_SATURDAY_CONVERTED",
    prior_rank: "PREV_LAST_KNOCK_SATURDAY_RANK",
  },
  "DMs after 8 PM per Day": {
    value: "DMS_AFTER_8_PM_PER_DAY",
    rank: "DMS_AFTER_8_PM_PER_DAY_RANK",
    top: "TOP_DMS_AFTER_8_PM_PER_DAY",
    prior_value: "PREV_DMS_AFTER_8_PM_PER_DAY",
    prior_rank: "PREV_DMS_AFTER_8_PM_PER_DAY_RANK",
  },
  "Sold After 8 PM Revenue per Day": {
    value: "SOLD_AFTER_8_PM_REVENUE_PER_DAY",
    rank: "SOLD_AFTER_8_PM_REVENUE_PER_DAY_RANK",
    top: "TOP_SOLD_AFTER_8_PM_REVENUE",
    prior_value: "PREV_SOLD_AFTER_8_PM_REVENUE_PER_DAY",
    prior_rank: "PREV_SOLD_AFTER_8_PM_REVENUE_PER_DAY_RANK",
  },

  // ------------------------ CONVERSION ------------------------
  "DMs per Sale": {
    value: "DMS_PER_SALE",
    prior_value: "PREV_DMS_PER_SALE",
  },
  "Sales to Service Ratio": {
    value: "SALES_TO_SERVICE_PCT",
    rank: "SALES_TO_SERVICE_PCT_RANK",
    top: "TOP_SALES_TO_SERVICE_PCT",
    prior_value: "PREV_SALES_TO_SERVICE_PCT",
    prior_rank: "PREV_SALES_TO_SERVICE_PCT_RANK",
  },
  "Same Day %": {
    value: "SAME_DAY_SERVICED_PCT",
    rank: "SAME_DAY_SERVICED_PCT_RANK",
    top: "TOP_SAME_DAY_SERVICED_PCT",
    prior_value: "PREV_SAME_DAY_SERVICED_PCT",
    prior_rank: "PREV_SAME_DAY_SERVICED_PCT_RANK",
  },

  // ------------------------ ACV ------------------------
  ACV: {
    value: "ACV",
    rank: "ACV_RANK",
    top: "TOP_ACV",
    prior_value: "PREV_ACV",
    prior_rank: "PREV_ACV_RANK",
  },
  "Avg Initial Price": {
    value: "AVG_INITIAL_PRICE",
    rank: "AVG_INITIAL_PRICE_RANK",
    top: "TOP_AVG_INITIAL_PRICE",
    prior_value: "PREV_AVG_INITIAL_PRICE",
    prior_rank: "PREV_AVG_INITIAL_PRICE_RANK",
  },
  "Avg Monthly Price": {
    value: "AVG_MONTHLY_PRICE",
    rank: "AVG_MONTHLY_PRICE_RANK",
    top: "TOP_AVG_MONTHLY_PRICE",
    prior_value: "PREV_AVG_MONTHLY_PRICE",
    prior_rank: "PREV_AVG_MONTHLY_PRICE_RANK",
  },
  "Avg $ Above Floor (Pro)": {
    value: "AVG_DOLLARS_ABOVE_FLOOR_PRO",
    rank: "AVG_DOLLARS_ABOVE_FLOOR_PRO_RANK",
    top: "TOP_AVG_DOLLARS_ABOVE_FLOOR_PRO",
    prior_value: "PREV_AVG_DOLLARS_ABOVE_FLOOR_PRO",
    prior_rank: "PREV_AVG_DOLLARS_ABOVE_FLOOR_PRO_RANK",
  },
  "Basic %": {
    value: "BASIC_PCT",
    rank: "BASIC_PCT_RANK",
    top: "TOP_BASIC_PCT",
    prior_value: "PREV_BASIC_PCT",
    prior_rank: "PREV_BASIC_PCT_RANK",
  },
  "Premium %": {
    value: "PREMIUM_PCT",
    rank: "PREMIUM_PCT_RANK",
    top: "TOP_PREMIUM_PCT",
    prior_value: "PREV_PREMIUM_PC", // sheet uses PREV_PREMIUM_PC
    prior_rank: "PREV_PREMIUM_PCT_RANK",
  },

  // ------------------------ RETENTION ------------------------
  "ROR % (YTD)": {
    value: "ROR_CANCEL_PCT_YTD",
    rank: "ROR_CANCEL_PCT_YTD_RANK",
    top: "TOP_ROR_CANCEL_PCT_YTD",
  },
  "Unqualified % (YTD)": {
    value: "UNQUALIFIED_ACCOUNT_PCT_YTD",
    top: "TOP_UNQUALIFIED_ACCOUNT_PCT_YTD",
  },
  "Avg Pin Score (YTD)": {
    value: "AVG_SERVICED_PIN_SCORE_YTD",
    rank: "AVG_SERVICED_PIN_SCORE_YTD_RANK",
    top: "TOP_AVG_SERVICED_PIN_SCORE_YTD",
  },
  "Avg Pin Score (Week)": {
    value: "AVG_SERVICED_PIN_SCORE",
    rank: "AVG_SERVICED_PIN_SCORE_RANK",
    top: "TOP_AVG_SERVICED_PIN_SCORE",
    prior_value: "PREV_AVG_SERVICED_PIN_SCORE",
    prior_rank: "PREV_AVG_SERVICED_PIN_SCORE_RANK",
  },
  "Quartile 1 % (YTD)": {
    value: "QUARTILE_1_PCT_YTD",
    rank: "QUARTILE_1_PCT_YTD_RANK",
    top: "TOP_QUARTILE_1_PCT_YTD",
  },
  "Quartile 1 % (Week)": {
    value: "QUARTILE_1_PCT",
    rank: "QUARTILE_1_PCT_RANK",
    top: "TOP_QUARTILE_1_PCT",
    prior_value: "PREV_QUARTILE_1_PCT",
    prior_rank: "PREV_QUARTILE_1_PCT_RANK",
  },
  "% PCT (YTD)": {
    value: "PCT_PERCENTAGE_YTD",
    rank: "PCT_PERCENTAGE_YTD_RANK",
    top: "TOP_PCT_PERCENTAGE_YTD",
  },
};

/* --- static layout data --- */
type RowData = {
  label: string;
  selected: [string, string, string];
  prior: [string, string];
};

type SectionData = {
  title: string;
  rows: RowData[];
};

const scorecardData: SectionData[] = [
  {
    title: "YTD Overall",
    rows: [
      {
        label: "Adjusted Serviced CV (YTD)",
        selected: ["null", "null", "null"],
        prior: ["n/a", "n/a"],
      },
      {
        label: "Projected PCT (YTD)",
        selected: ["null", "null", "null"],
        prior: ["n/a", "n/a"],
      },
      {
        label: "24+ Month % (YTD)",
        selected: ["null", "null", "null"],
        prior: ["n/a", "n/a"],
      },
      {
        label: "12 Month % (YTD)",
        selected: ["null", "null", "null"],
        prior: ["n/a", "n/a"],
      },
    ],
  },
  {
    title: "Overall",
    rows: [
      {
        label: "Adjusted Serviced CV (Week)",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Serviced Accounts",
        selected: ["null", "n/a", "n/a"],
        prior: ["null", "n/a"],
      },
    ],
  },
  {
    title: "Effort",
    rows: [
      {
        label: "Days Knocked",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "DMs per Day",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Avg First Knock (Weekday)",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Avg Last Knock (Weekday)",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Avg First Knock (Sat)",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Avg Last Knock (Sat)",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "DMs after 8 PM per Day",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Sold After 8 PM Revenue per Day",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
    ],
  },
  {
    title: "Conversion",
    rows: [
      {
        label: "DMs per Sale",
        selected: ["null", "n/a", "n/a"],
        prior: ["null", "n/a"],
      },
      {
        label: "Sales to Service Ratio",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Same Day %",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
    ],
  },
  {
    title: "ACV",
    rows: [
      {
        label: "ACV",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Avg Initial Price",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Avg Monthly Price",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Avg $ Above Floor (Pro)",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Basic %",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Premium %",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
    ],
  },
  {
    title: "Retention",
    rows: [
      {
        label: "ROR % (YTD)",
        selected: ["null", "null", "null"],
        prior: ["n/a", "n/a"],
      },
      {
        label: "Unqualified % (YTD)",
        selected: ["null", "3% Limit", "null"],
        prior: ["n/a", "n/a"],
      },
      {
        label: "Avg Pin Score (YTD)",
        selected: ["null", "null", "null"],
        prior: ["n/a", "n/a"],
      },
      {
        label: "Avg Pin Score (Week)",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "Quartile 1 % (YTD)",
        selected: ["null", "null", "null"],
        prior: ["n/a", "n/a"],
      },
      {
        label: "Quartile 1 % (Week)",
        selected: ["null", "null", "null"],
        prior: ["null", "null"],
      },
      {
        label: "% PCT (YTD)",
        selected: ["null", "null", "null"],
        prior: ["n/a", "n/a"],
      },
    ],
  },
];

const RepScorecard = ({
  repType,
  repName,
  fullData,
}: {
  repType: any;
  repName: any;
  fullData: any;
}) => {
  const [selectedRepType, setSelectedRepType] = useState<any>("");
  const [selectedRepName, setSelectedRepName] = useState<any>("");
  const [selectedWeek, setSelectedWeek] = useState<any>("");
  const [isOpen, setIsOpen] = useState(false);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const pickerRef = useRef<HTMLDivElement>(null);
  const [filteredData, setFilteredData] = useState<any>([]);
  const [metricsData, setMetricsData] = useState<any>(null);
  const [repNameSearch, setRepNameSearch] = useState<string>("");

  // Compute filtered options for Rep Name based on selected Rep Type
  const filteredRepNames = selectedRepType
    ? Array.from(
        new Set(
          fullData
            .filter((item: any) => item.REP_TYPE === selectedRepType)
            .map((item: any) => item.REP_NAME)
        )
      ).sort()
    : repName;

  // Compute filtered options for Week based on selected Rep Type and Rep Name
  const filteredWeeks = (() => {
    let data = fullData;
    if (selectedRepType) {
      data = data.filter((item: any) => item.REP_TYPE === selectedRepType);
    }
    if (selectedRepName) {
      data = data.filter((item: any) => item.REP_NAME === selectedRepName);
    }
    return Array.from(
      new Set(
        data.map(
          (item: any) =>
            `${item.START_OF_WEEK_DATE} to ${item.END_OF_WEEK_DATE}`
        )
      )
    ).sort();
  })();

  // Clear dependent selections when parent selection changes
  const handleRepTypeChange = (value: string) => {
    setSelectedRepType(value);
    // Clear rep name if it's not in the filtered list
    if (selectedRepName) {
      const newFilteredNames = Array.from(
        new Set(
          fullData
            .filter((item: any) => item.REP_TYPE === value)
            .map((item: any) => item.REP_NAME)
        )
      );
      if (!newFilteredNames.includes(selectedRepName)) {
        setSelectedRepName("");
      }
    }
    // Clear week if it's not in the filtered list
    if (selectedWeek) {
      const newFilteredWeeks = Array.from(
        new Set(
          fullData
            .filter((item: any) => item.REP_TYPE === value)
            .filter(
              (item: any) =>
                !selectedRepName || item.REP_NAME === selectedRepName
            )
            .map(
              (item: any) =>
                `${item.START_OF_WEEK_DATE} to ${item.END_OF_WEEK_DATE}`
            )
        )
      );
      if (!newFilteredWeeks.includes(selectedWeek)) {
        setSelectedWeek("");
      }
    }
  };

  const handleRepNameChange = (value: string) => {
    setSelectedRepName(value);

    // Automatically set the Rep Type for the selected Rep Name
    if (value && fullData && fullData.length > 0) {
      const repData = fullData.find((item: any) => item.REP_NAME === value);
      if (repData && repData.REP_TYPE) {
        setSelectedRepType(repData.REP_TYPE);
      }
    }

    // Clear week if it's not in the filtered list
    if (selectedWeek) {
      const newFilteredWeeks = Array.from(
        new Set(
          fullData
            .filter(
              (item: any) =>
                !selectedRepType || item.REP_TYPE === selectedRepType
            )
            .filter((item: any) => item.REP_NAME === value)
            .map(
              (item: any) =>
                `${item.START_OF_WEEK_DATE} to ${item.END_OF_WEEK_DATE}`
            )
        )
      );
      if (!newFilteredWeeks.includes(selectedWeek)) {
        setSelectedWeek("");
      }
    }
  };

  const daysInMonth = (date: any) =>
    new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date: any) =>
    new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  useEffect(() => {
    const handleClickOutside = (e: any) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- Helpers for dates & formatting ---
  const isoDate = (d: Date) => {
    const y = d.getFullYear();
    const m = `${d.getMonth() + 1}`.padStart(2, "0");
    const day = `${d.getDate()}`.padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const parseISO = (s: string) => {
    // Accepts YYYY-MM-DD or other date string
    if (!s) return null;
    const d = new Date(s);
    if (!isNaN(d.getTime())) return d;
    // fallback try replacing slashes
    const s2 = s.replace(/-/g, "/");
    const d2 = new Date(s2);
    return isNaN(d2.getTime()) ? null : d2;
  };

  const formatLong = (s: string | Date | null) => {
    if (!s) return "";
    const d = typeof s === "string" ? parseISO(s) : s;
    if (!d) return "";
    return d.toLocaleDateString("en-US", {
      month: "long",
      day: "2-digit",
      year: "numeric",
    });
  };

  const formatHeaderWeekRange = (start: string, end: string) => {
    if (!start || !end) return "";
    return `${formatLong(start)} - ${formatLong(end)}`;
  };

  const formatCurrency = (v: any) => {
    if (v == null) return "n/a";
    const num = Number(String(v).replace(/[^0-9.-]+/g, ""));
    if (isNaN(num)) return String(v);
    // Round to whole number and format as currency
    return Math.round(num).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    });
  };

  const formatPercent = (v: any, precision: number = 1) => {
    if (v == null) return "n/a";
    const s = String(v).trim();
    if (s.endsWith("%")) {
      // Already has %, extract number and format with precision
      const num = Number(s.replace("%", ""));
      if (isNaN(num)) return s;
      return precision === 0
        ? `${Math.round(num)}%`
        : `${num.toFixed(precision)}%`;
    }
    const num = Number(s);
    if (isNaN(num)) return s;

    // If number is less than 1, assume it's a decimal (0.85 -> 85%)
    if (num < 1 && num > 0) {
      const percentage = num * 100;
      return precision === 0
        ? `${Math.round(percentage)}%`
        : `${percentage.toFixed(precision)}%`;
    }

    // Otherwise treat as whole number percentage
    return precision === 0
      ? `${Math.round(num)}%`
      : `${num.toFixed(precision)}%`;
  };

  const formatValueByKey = (key: string, value: any) => {
    if (value == null) return "n/a";
    if (value === "null") return "null"; // Preserve "null" string

    // Safety check for undefined/null key
    if (!key) return String(value);

    // Special handling for TOP_QUARTILE_1_PCT - multiply by 100
    let v = String(value);
    if (key.toUpperCase() === "TOP_QUARTILE_1_PCT") {
      const numValue = Number(value);
      if (!isNaN(numValue)) {
        v = String(numValue * 100);
      }
    }

    // override rules (specific columns that should be dollars, not percent)
    // These columns have "PCT" in the name but actually contain dollar values
    const currencyOverrides = ["PROJECTED_PCT_YTD", "TOP_PROJECTED_PCT_YTD"];

    if (currencyOverrides.includes(key.toUpperCase())) {
      return formatCurrency(v);
    }

    // YTD Overall section metrics should have whole number percentages
    const ytdOverallMetrics = [
      "PCT_24_MO_YTD",
      "TOP_PCT_24_MO_YTD",
      "PCT_12_MO_YTD",
      "TOP_PCT_12_MO_YTD",
    ];

    // Check if this is a percentage field
    if (/PCT|%|PERCENT/i.test(key)) {
      // Use precision 0 (whole numbers) for YTD Overall metrics, precision 1 for others
      const precision = ytdOverallMetrics.includes(key.toUpperCase()) ? 0 : 1;
      return formatPercent(v, precision);
    }

    if (/CV|REVENUE|PRICE|ACV|AMOUNT|DOLLARS|SOLD/i.test(key))
      return formatCurrency(v);

    return v;
  };

  // safe getter - returns "n/a" if column doesn't exist, "null" if exists but empty, or the value
  const safeGet = (row: any, col: string) => {
    if (!row || !col) return "n/a";

    // Check if column exists in the row
    if (!(col in row)) {
      return "n/a"; // Column doesn't exist in dataset
    }

    const val = row[col];
    // Column exists but value is null/undefined/empty
    if (val === null || val === undefined || val === "") {
      return "null";
    }

    return val;
  };

  // Helper to check if value is numeric
  const isNumericValue = (val: any) => {
    if (val === null || val === undefined) return false;
    const str = String(val).replace(/[$,%]/g, "").trim();
    return !isNaN(Number(str)) && str !== "";
  };

  // Aggregate to a SINGLE control value (average for numbers, most common for text)
  const aggregateSingleValue = (rows: any[], col: string, colKey: string) => {
    if (!rows || rows.length === 0) return "n/a";

    const values: any[] = [];
    for (const r of rows) {
      const v = safeGet(r, col);
      // Only include actual values, not "null" or "n/a" strings
      if (v !== null && v !== "null" && v !== "n/a") values.push(v);
    }

    if (values.length === 0) return "null"; // Column exists but no values
    if (values.length === 1) return formatValueByKey(colKey, values[0]);

    // Check if all values are numeric
    const allNumeric = values.every((v) => isNumericValue(v));

    if (allNumeric) {
      // Calculate average for numeric values
      const nums = values.map((v) => {
        const str = String(v).replace(/[$,%]/g, "").trim();
        return Number(str);
      });
      const sum = nums.reduce((acc, n) => acc + n, 0);
      const avg = sum / nums.length;

      // Round to whole number before formatting
      const roundedAvg = Math.round(avg);

      // Format the rounded average based on the column type
      return formatValueByKey(colKey, roundedAvg);
    } else {
      // For non-numeric values, return the most common value
      const counts: Record<string, number> = {};
      values.forEach((v) => {
        const key = String(v);
        counts[key] = (counts[key] || 0) + 1;
      });

      let maxCount = 0;
      let mostCommon = values[0];
      Object.entries(counts).forEach(([key, count]) => {
        if (count > maxCount) {
          maxCount = count;
          mostCommon = key;
        }
      });

      return String(mostCommon);
    }
  };

  // compute prior week ISO week string (YYYY-MM-DD to YYYY-MM-DD)
  const computePrevWeekString = (weekStr: string) => {
    if (!weekStr) return null;
    const parts = weekStr.split(" to ").map((p) => p.trim());
    const startRaw = parts[0];
    const startDateObj = parseISO(startRaw);
    if (!startDateObj) return null;
    const prevStart = new Date(startDateObj);
    prevStart.setDate(prevStart.getDate() - 7);
    const prevEnd = new Date(prevStart);
    prevEnd.setDate(prevEnd.getDate() + 6);
    return `${isoDate(prevStart)} to ${isoDate(prevEnd)}`;
  };

  // core extraction
  const extractMetricsFromData = (
    rows: any[],
    selectedWeekStr?: string,
    repName?: string,
    repType?: string
  ) => {
    const metricsMap: any = {};

    // find selectedRow if possible (for single selection)
    let selRow = null;

    if (rows && rows.length === 1) {
      selRow = rows[0];
    } else if (
      rows &&
      rows.length > 1 &&
      selectedWeekStr &&
      repName &&
      repType
    ) {
      // try find the exact row matching rep & week
      selRow = rows.find(
        (r: any) =>
          String(r.REP_NAME) === repName &&
          String(r.REP_TYPE) === repType &&
          `${r.START_OF_WEEK_DATE} to ${r.END_OF_WEEK_DATE}` === selectedWeekStr
      );
    }

    // If selRow exists, compute prevRow using fullData (we'll look in full dataset)
    if (selRow) {
      // find prev row inside fullData (we receive fullData via closure; we'll rely on outer scope filteredData later)
      // But here we will not have fullData. We'll compute prevRow in component-level effect to ensure fullData available.
    }

    // Build default metrics scaffolding
    for (const section of scorecardData) {
      for (const row of section.rows) {
        const label = row.label;
        const map = KPI_MAP[label];
        metricsMap[label] = {
          value: "n/a",
          rank: "n/a",
          top: "n/a",
          prior_value: "n/a",
          prior_rank: "n/a",
        };

        if (!map) continue;

        // if exactly one row -> take exact values (formatted)
        if (rows && rows.length === 1) {
          const r = rows[0];
          metricsMap[label] = {
            value: formatValueByKey(map.value, safeGet(r, map.value)) || "n/a",
            rank: safeGet(r, map.rank) ?? "n/a",
            top: formatValueByKey(map.top, safeGet(r, map.top)) || "n/a",
            prior_value:
              formatValueByKey(map.prior_value, safeGet(r, map.prior_value)) ||
              "n/a",
            prior_rank: safeGet(r, map.prior_rank) ?? "n/a",
          };
        } else {
          // multiple rows (aggregate) -> show single control value (average for numbers, most common for text)
          metricsMap[label] = {
            value: aggregateSingleValue(rows, map.value, map.value),
            rank: "Select Control value", // Ranks show this message when aggregated
            top: aggregateSingleValue(rows, map.top, map.top),
            prior_value: aggregateSingleValue(
              rows,
              map.prior_value,
              map.prior_value
            ),
            prior_rank: "Select Control value", // Ranks show this message when aggregated
          };
        }
      }
    }

    return { metricsMap, selRowCandidate: selRow };
  };

  // When filters change -> compute filteredData, metricsData, selectedRow and priorRow using fullData
  useEffect(() => {
    if (!fullData || fullData.length === 0) {
      setFilteredData([]);
      setMetricsData(null);
      return;
    }

    let filtered = [...fullData];

    if (selectedRepType)
      filtered = filtered.filter((i: any) => i.REP_TYPE === selectedRepType);
    if (selectedRepName)
      filtered = filtered.filter((i: any) => i.REP_NAME === selectedRepName);
    if (selectedWeek) {
      filtered = filtered.filter(
        (i: any) =>
          `${i.START_OF_WEEK_DATE} to ${i.END_OF_WEEK_DATE}` === selectedWeek
      );
    }

    setFilteredData(filtered);

    // Extract metrics (aggregated or single)
    const { selRowCandidate } = extractMetricsFromData(
      filtered,
      selectedWeek,
      selectedRepName,
      selectedRepType
    );

    // If we have a single selected row candidate OR there are filters that uniquely identify a row, set the selectedRow
    let selRowFinal = null;
    if (filtered.length === 1) selRowFinal = filtered[0];
    else if (selRowCandidate) selRowFinal = selRowCandidate;

    // compute priorRow: find the actual previous week row for the same rep & type from fullData
    let prior = null;
    if (selRowFinal) {
      const prevWeekStr = computePrevWeekString(
        `${selRowFinal.START_OF_WEEK_DATE} to ${selRowFinal.END_OF_WEEK_DATE}`
      );
      if (prevWeekStr) {
        // search fullData for same rep & prevWeekStr
        prior = fullData.find(
          (r: any) =>
            String(r.REP_NAME) === String(selRowFinal.REP_NAME) &&
            String(r.REP_TYPE) === String(selRowFinal.REP_TYPE) &&
            `${r.START_OF_WEEK_DATE} to ${r.END_OF_WEEK_DATE}` === prevWeekStr
        );
      }
    }

    // If prior not found, we attempt to use PREV_* fields from selRowFinal (fallback)
    if (!prior && selRowFinal) {
      // create a synthetic prior object using PREV_ columns when available
      const synthetic: any = {};
      Object.keys(KPI_MAP).forEach((label) => {
        const m = KPI_MAP[label];
        synthetic[m.value] = safeGet(selRowFinal, m.prior_value) ?? null;
        synthetic[m.rank] = safeGet(selRowFinal, m.prior_rank) ?? null;
        synthetic[m.top] = null;
      });
      // Also copy header-level fields if present
      synthetic.TOTAL_REPS_WEEK = selRowFinal.TOTAL_REPS_WEEK ?? null;
      synthetic.TOTAL_REPS_YTD = selRowFinal.TOTAL_REPS_YTD ?? null;
      prior = Object.keys(synthetic).length > 0 ? synthetic : null;
    }

    // Only show exact row values if REP NAME is selected
    // Without rep name, show "Select Control value" for ALL fields
    const hasRepNameSelected = selectedRepName && selectedRepName.trim() !== "";

    if (selRowFinal && hasRepNameSelected) {
      // create final metrics by reading selRowFinal
      // Prior week data comes from PREV_ columns in the SAME row
      const finalMetrics: any = {};
      for (const section of scorecardData) {
        for (const row of section.rows) {
          const label = row.label;
          const map = KPI_MAP[label];
          if (!map) {
            finalMetrics[label] = {
              value: "n/a",
              rank: "n/a",
              top: "n/a",
              prior_value: "n/a",
              prior_rank: "n/a",
            };
            continue;
          }

          const rawValue = safeGet(selRowFinal, map.value);
          const formattedValue = formatValueByKey(map.value, rawValue);

          const rawTop = safeGet(selRowFinal, map.top);
          const formattedTop = formatValueByKey(map.top, rawTop);

          const rawPriorValue = map.prior_value
            ? safeGet(selRowFinal, map.prior_value)
            : "n/a";
          const formattedPriorValue = map.prior_value
            ? formatValueByKey(map.prior_value, rawPriorValue)
            : "n/a";

          finalMetrics[label] = {
            value: formattedValue,
            rank:
              label === "Unqualified % (YTD)"
                ? "3% Limit"
                : safeGet(selRowFinal, map.rank),
            top: formattedTop,
            // Prior week data comes from PREV_ columns in the selected row
            prior_value: formattedPriorValue,
            prior_rank: map.prior_rank
              ? safeGet(selRowFinal, map.prior_rank)
              : "n/a",
          };
        }
      }
      setMetricsData(finalMetrics);
    } else {
      // Show "Select Control value" for ALL fields when Rep Name not selected
      const placeholderMetrics: any = {};
      for (const section of scorecardData) {
        for (const row of section.rows) {
          placeholderMetrics[row.label] = {
            value: "Select Control value",
            rank:
              row.label === "Unqualified % (YTD)"
                ? "3% Limit"
                : "Select Control value",
            top: "Select Control value",
            prior_value: "Select Control value",
            prior_rank: "Select Control value",
          };
        }
      }
      setMetricsData(placeholderMetrics);
    }
  }, [fullData, selectedRepType, selectedRepName, selectedWeek]);

  // calendar helpers (unchanged)
  const handleDateClick = (day: any) => {
    const selectedDate = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    );

    if (!startDate) {
      setStartDate(selectedDate);
    } else if (!endDate) {
      if (selectedDate >= startDate) {
        setEndDate(selectedDate);
        setIsOpen(false);
      } else {
        setStartDate(selectedDate);
        setEndDate(null);
      }
    } else {
      setStartDate(selectedDate);
      setEndDate(null);
    }
  };

  const isDateInRange = (day: any) => {
    if (!startDate || !endDate) return false;
    const date = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    );
    return date > startDate && date < endDate;
  };

  const isStartOrEnd = (day: any) => {
    const date = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    );
    return (
      (startDate && date.toDateString() === startDate.toDateString()) ||
      (endDate && date.toDateString() === endDate.toDateString())
    );
  };

  const formatDate = (date: any) => {
    if (!date) return "";
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const handlePrevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1)
    );
  };

  const blanks = Array(firstDayOfMonth(currentMonth)).fill(null);
  const daysArray = Array.from(
    { length: daysInMonth(currentMonth) },
    (_, i) => i + 1
  );

  // Header values - use first row of filtered data if available
  const firstFilteredRow =
    filteredData && filteredData.length > 0 ? filteredData[0] : null;

  const headerRepName = selectedRepName || "All Reps";
  const headerRepType = selectedRepType || "All Types";
  const headerTeam = firstFilteredRow?.TEAM_NAME || "All Teams";
  const headerWeekRange = selectedWeek
    ? firstFilteredRow
      ? formatHeaderWeekRange(
          firstFilteredRow.START_OF_WEEK_DATE,
          firstFilteredRow.END_OF_WEEK_DATE
        )
      : selectedWeek
    : "Select control value";
  const headerTotalRepsWeek =
    firstFilteredRow?.TOTAL_REPS_WEEK ?? filteredData.length;
  const headerTotalRepsYtd = firstFilteredRow?.TOTAL_REPS_YTD ?? "n/a";

  return (
    <div className="min-h-screen bg-[#f4f4f4] p-8 font-sans text-slate-800">
      {/* Title and Slicers Section */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-20 mb-4">
          <h1 className="text-2xl font-medium text-[#1a3c34] flex-shrink-0">
            Rep Scorecard - Week
          </h1>

          {/* FIXED: FLEXBOX + RESPONSIVE WIDTHS */}
          <div className="flex flex-wrap gap-4 w-full">
            {/* REP TYPE */}
            <div className="flex-1 min-w-[150px]">
              <Label className="text-xs text-gray-600 mb-2 block">
                Rep Type
              </Label>
              <div className="relative">
                <Select
                  value={selectedRepType}
                  onValueChange={handleRepTypeChange}
                >
                  <SelectTrigger className="h-9 bg-white border-gray-200 w-full">
                    <SelectValue placeholder="Select value" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[150px] overflow-y-auto">
                    {repType.map((type: any) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedRepType && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRepTypeChange("");
                    }}
                    className="absolute right-8 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Clear selection"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* REP NAME */}
            <div className="flex-1 min-w-[150px]">
              <Label className="text-xs text-gray-600 mb-2 block">
                Rep Name
              </Label>
              <div className="relative">
                <Select
                  value={selectedRepName}
                  onValueChange={handleRepNameChange}
                >
                  <SelectTrigger className="h-9 bg-white border-gray-200 w-full">
                    <SelectValue placeholder="Select value" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[250px]">
                    <div className="px-2 pb-2 sticky top-0 bg-white z-10">
                      <input
                        type="text"
                        placeholder="Search rep name..."
                        value={repNameSearch}
                        onChange={(e) => setRepNameSearch(e.target.value)}
                        onKeyDown={(e) => e.stopPropagation()}
                        className="w-full h-8 px-3 text-sm border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                    <div className="max-h-[150px] overflow-y-auto">
                      {filteredRepNames
                        .filter((name: string) =>
                          name
                            .toLowerCase()
                            .includes(repNameSearch.toLowerCase())
                        )
                        .map((name: any) => (
                          <SelectItem key={name} value={name}>
                            {name}
                          </SelectItem>
                        ))}
                      {filteredRepNames.filter((name: string) =>
                        name.toLowerCase().includes(repNameSearch.toLowerCase())
                      ).length === 0 && (
                        <div className="px-2 py-6 text-center text-sm text-gray-500">
                          No results found
                        </div>
                      )}
                    </div>
                  </SelectContent>
                </Select>

                {selectedRepName && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRepNameChange("");
                    }}
                    className="absolute right-8 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Clear selection"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* WEEK */}
            <div className="flex-1 min-w-[225px]">
              <Label className="text-xs text-gray-600 mb-2 block">Week</Label>
              <div className="relative">
                <Select value={selectedWeek} onValueChange={setSelectedWeek}>
                  <SelectTrigger className="h-9 bg-white border-gray-200 w-full">
                    <SelectValue placeholder="Select value" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[150px] overflow-y-auto">
                    {filteredWeeks.map((w: any) => (
                      <SelectItem key={w} value={w}>
                        {w}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedWeek && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedWeek("");
                    }}
                    className="absolute right-8 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Clear selection"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* END OF WEEK DATE */}
            <div className="flex-1 min-w-[160px]">
              <Label className="text-xs text-gray-600 mb-2 block">
                End of Week Date
              </Label>

              <div className="relative" ref={pickerRef}>
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className="w-full h-9 px-3 bg-white border border-gray-200 rounded text-sm text-gray-700 flex items-center justify-between hover:border-gray-300 transition"
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>
                      {startDate && endDate
                        ? `${formatDate(startDate)} - ${formatDate(endDate)}`
                        : startDate
                        ? `${formatDate(startDate)} - Select end date`
                        : "Select da..."}
                    </span>
                  </div>

                  <ChevronRight
                    className={`h-4 w-4 text-gray-400 transition ${
                      isOpen ? "rotate-90" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="absolute top-12 left-0 bg-white border border-gray-200 rounded shadow-lg z-10 p-4 w-80">
                    <div className="flex items-center justify-between mb-4">
                      <button
                        onClick={handlePrevMonth}
                        className="p-1 hover:bg-gray-100 rounded"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <span className="text-sm font-semibold text-gray-900">
                        {currentMonth.toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                      <button
                        onClick={handleNextMonth}
                        className="p-1 hover:bg-gray-100 rounded"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 mb-2">
                      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                        (day) => (
                          <div
                            key={day}
                            className="text-center text-xs font-semibold text-gray-600 py-2"
                          >
                            {day}
                          </div>
                        )
                      )}
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                      {blanks.map((_, i) => (
                        <div key={`blank-${i}`}></div>
                      ))}
                      {daysArray.map((day) => (
                        <button
                          key={day}
                          onClick={() => handleDateClick(day)}
                          className={`h-8 text-xs rounded transition ${
                            isStartOrEnd(day)
                              ? "bg-blue-600 text-white font-semibold"
                              : isDateInRange(day)
                              ? "bg-blue-100 text-blue-900"
                              : "hover:bg-gray-100 text-gray-900"
                          }`}
                        >
                          {day}
                        </button>
                      ))}
                    </div>

                    {startDate && endDate && (
                      <button
                        onClick={() => {
                          setStartDate(null);
                          setEndDate(null);
                        }}
                        className="w-full mt-4 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition"
                      >
                        Clear Selection
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Border after title and slicers */}
        <div className="border-t border-gray-300 mb-6"></div>

        {/* Left info section with 4 values */}
        <div className="mb-1">
          {/* Row 1: Rep Name/Type + Selected Week + Prior Week headers */}
          <div className="grid grid-cols-[300px_1fr_350px] gap-x-8 mb-1">
            <div className="text-sm font-medium">
              {!selectedRepName
                ? "Select control value"
                : `${headerRepName} - ${headerRepType}`}
            </div>
            <div className="text-center font-medium text-sm ml-24">
              Selected Week
            </div>
            <div className="text-center font-medium text-sm">Prior Week</div>
          </div>

          {/* Row 2: Team */}
          <div className="text-sm font-medium mb-1">
            {!selectedRepName ? "Select control value" : headerTeam}
          </div>

          <div className="grid grid-cols-[415px_1fr_350px] gap-x-8">
            <div></div>
            <div className="border-t border-gray-300"></div>
            <div className="border-t border-gray-300"></div>
          </div>

          {/* Row 3: Week Range */}
          <div className="text-sm font-medium">{headerWeekRange}</div>
        </div>

        {/* Border after week range */}

        {/* Row 4: Weekly ranking text + Column headers on same line */}
        <div className="grid grid-cols-[300px_1fr_350px] gap-x-8 items-center mb-2">
          {/* LEFT: Weekly ranking text */}
          <div className="text-xs text-gray-600">
            Weekly ranking out of{" "}
            <span className="font-bold">
              {!selectedRepName ? "Select control value" : headerTotalRepsWeek}
            </span>{" "}
            reps, YTD ranking out of{" "}
            <span className="font-bold">
              {!selectedRepName ? "Select control value" : headerTotalRepsYtd}
            </span>{" "}
            reps.
          </div>

          {/* CENTER: Selected Week Column Headers */}
          <div className="grid grid-cols-[100px_1fr] gap-4">
            <div></div>
            <div className="grid grid-cols-3 gap-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">
              <div>VALUE</div>
              <div>RANK</div>
              <div>TOP REP</div>
            </div>
          </div>

          {/* RIGHT: Prior Week Column Headers */}
          <div className="grid grid-cols-2 gap-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">
            <div>VALUE</div>
            <div>RANK</div>
          </div>
        </div>
      </div>

      {/* Content rows */}
      <div className="space-y-12">
        {scorecardData.map((section, idx) => (
          <MetricSection key={idx} data={section} metricsData={metricsData} />
        ))}
      </div>
    </div>
  );
};

const MetricSection = ({
  data,
  metricsData,
}: {
  data: SectionData;
  metricsData: any;
}) => {
  return (
    <div className="grid grid-cols-[200px_1fr_350px] gap-x-8">
      {/* Section Title - fixed width to align with labels */}
      <div className="flex items-start pt-2">
        <div className="flex items-center h-full text-lg font-medium text-[#1a3c34]">
          {data.title}
        </div>
      </div>

      {/* Selected Week Data */}
      <div className="w-full">
        {data.rows.map((row, i) => {
          const metric = metricsData?.[row.label];
          return (
            <div
              key={i}
              className="grid grid-cols-[200px_1fr] gap-4 mb-2 items-center"
            >
              <div className="text-right text-xs font-bold text-gray-700 whitespace-nowrap">
                {row.label}
              </div>
              <div className="grid grid-cols-3 gap-4">
                <ValueBox value={metric?.value ?? "n/a"} />
                <ValueBox value={metric?.rank ?? "n/a"} />
                <ValueBox value={metric?.top ?? "n/a"} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Prior Week Data */}
      <div className="w-full">
        {data.rows.map((row, i) => {
          const metric = metricsData?.[row.label];
          return (
            <div key={i} className="grid grid-cols-2 gap-4 mb-2">
              <ValueBox value={metric?.prior_value ?? "n/a"} />
              <ValueBox value={metric?.prior_rank ?? "n/a"} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ValueBox = ({ value }: { value: string }) => {
  const v = value ?? "n/a";
  const isGray =
    typeof v === "string" &&
    (v.toLowerCase() === "n/a" ||
      v === "3% Limit" ||
      v.toLowerCase() === "null");
  const isSelectControl = v === "Select Control value";

  return (
    <div
      className={`bg-[#cadfdd] rounded h-8 flex items-center justify-center text-center text-xs font-bold ${
        isGray
          ? "text-gray-500"
          : isSelectControl
          ? "text-gray-600 italic"
          : "text-slate-800"
      }`}
    >
      {v}
    </div>
  );
};

export default RepScorecard;
