import React from "react";
import { useParams } from "react-router-dom";
import { TrendingUp } from "lucide-react";
import { DashboardDetailed } from "../dashboard/components";

const ConsumerForecasting = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="p-2">
      <div className="flex items-center p-2 pb-4">
        <TrendingUp className="w-6 h-6 text-orange-500 mr-3" />
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
          Consumer Forecasting
        </h1>
      </div>

      {/* Use DashboardDetailed component with consumer-specific props */}
      <DashboardDetailed
        consumerId={id}
        showFilters={false}
        showFeederSelection={false}
        showConsumerSelection={false}
      />
    </div>
  );
};

export default ConsumerForecasting;
