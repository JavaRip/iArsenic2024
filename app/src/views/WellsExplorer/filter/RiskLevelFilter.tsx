'use client';

import { Stack, FormControlLabel, Checkbox } from "@mui/material";
import TranslatableText from "@/components/TranslatableText";
import { predictionToRiskFactor } from "@/utils/predictionToRiskFactor";
import { RISK_LEVELS, RiskLevel } from "../FiltersType";

const RISK_LEVEL_PREDICTIONS: Record<RiskLevel, number> = {
    rare:   0.5,
    low:    1.5,
    medium: 2.5,
    high:   3.5,
    severe: 4.5,
};

interface props {
    riskLevels: RiskLevel[]
    setRiskLevels: (riskLevels: RiskLevel[]) => void
}

export default function RiskLevelFilter({
    riskLevels,
    setRiskLevels,
}: props) {
    function toggle(level: RiskLevel, checked: boolean) {
        setRiskLevels(
            RISK_LEVELS.filter(l => l === level ? checked : riskLevels.includes(l))
        );
    }

    return (
        <Stack mt='16px'>
            <TranslatableText
                fontWeight='bold'
                english="Risk Level"
                bengali="ঝুঁকির স্তর"
            />
            {RISK_LEVELS.map(level => {
                const label = predictionToRiskFactor(RISK_LEVEL_PREDICTIONS[level]);

                return (
                    <FormControlLabel
                        key={level}
                        control={
                            <Checkbox
                                checked={riskLevels.includes(level)}
                                onChange={e => toggle(level, e.target.checked)}
                            />
                        }
                        label={
                            <TranslatableText
                                english={label.english}
                                bengali={label.bengali}
                            />
                        }
                    />
                );
            })}
        </Stack>
    )
}
