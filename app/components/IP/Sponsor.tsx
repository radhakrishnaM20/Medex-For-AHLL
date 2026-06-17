// src/components/sponsor/SponsorForm.tsx

"use client";

import { Card, Input, Select, Spin, Tooltip } from "antd";
import { SponsorFormData } from "../../types/sponsor.types";
import { REGEX } from "../../constants/regex";
// import { number } from "zod";

const { Option } = Select;

type SponsorFormProps = {
  title: string;
  data: SponsorFormData;
  errors?: any;
  disabled?: boolean;

  sponsorOptions?: any[];
  insuranceOptions?: any[];

  onSponsorSearch?: (value: string) => void;
  onInsuranceSearch?: (value: string) => void;

  sponsorLoading?: boolean;
  insuranceLoading?: boolean;

  planOptions?: any[];
  planLoading?: boolean;
  onPlanSearch?: (keyword: string) => void;

  onChange: (
    field: keyof SponsorFormData,
    value: any,
    option?: any
  ) => void;
};

export default function SponsorForm({
  title,
  data,
  errors,
  disabled = false,

  sponsorOptions = [],
  insuranceOptions = [],

  sponsorLoading = false,
  insuranceLoading = false,

  onSponsorSearch,
  onInsuranceSearch,

  onChange,
  planOptions = [],
  planLoading = false,
  onPlanSearch,
}: SponsorFormProps) {

  console.log("planOptions", planOptions);

  return (
    <Card
      size="small"
      title={title}
      className="rounded-xl shadow-sm"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Sponsor */}
        <div>
          <label className="block mb-1 text-sm font-medium">
            Sponsor *
          </label>

          <Select maxLength={200}
            showSearch
            allowClear
            value={data?.sponsorName || undefined}
            placeholder="Search Sponsor"
            filterOption={false}
            className="w-full"
            onSearch={(value) => {

              if (value?.length > 2) {
                onSponsorSearch(value);
              }
            }}

            onChange={(value, option: any) => {

              // CLEAR CASE

              if (!value) {

                onChange("sponsorId", "");
                onChange("sponsorName", "");

                onChange("insuranceCompany", "");
                onChange("insuranceCompanyId", "");

                onChange("hasInsurance", false);

                return;
              }

              onChange(
                "sponsorName",
                value,
                option?.data
              );
            }}
          >
            {sponsorOptions?.map((obj: any) => (

              <Select.Option
                key={obj?.employerId}
                value={obj?.employerName}
                data={obj}
              >
                {obj?.employerName}
              </Select.Option>

            ))}
          </Select>
          <p className="text-red-500 text-xs mt-1">
            {errors?.sponsorName}
          </p>
        </div>

        {/* Insurance Company */}
        <div>
          <label className="block mb-1 text-sm font-medium">
            Insurance Company {data?.hasInsurance ? '*' : ""}
          </label>

          <Select maxLength={100}
            showSearch
            allowClear
            value={data?.insuranceCompany || undefined}
            placeholder="Search Insurance"
            filterOption={false}
            className="w-full"
            onSearch={(value) => {

              if (value?.length > 2) {
                onInsuranceSearch(value);
              }
            }}

            onChange={(value, option: any) => {

              // CLEAR CASE

              if (!value) {

                onChange("insuranceCompany", "");
                onChange("insuranceCompanyId", "");

                return;
              }

              onChange(
                "insuranceCompany",
                value
              );

              onChange(
                "insuranceCompanyId",
                option?.data?.insuranceCompanyId
              );
            }}
          >
            {insuranceOptions?.map((obj: any) => (

              <Select.Option
                key={obj?.insuranceCompanyId}
                value={obj?.insuranceCompanyName}
                data={obj}
              >
                {obj?.insuranceCompanyName}
              </Select.Option>

            ))}
          </Select>
          <p className="text-red-500 text-xs mt-1">
            {errors?.insuranceCompany}
          </p>
        </div>

        {/* Network Type */}
        <div>
          <label className="block mb-1 text-sm font-medium">
            Network / Plan Type *
          </label>

          <Select maxLength={10}
            className="w-full"
            disabled={disabled}
            value={data?.networkType}
            onChange={(value) =>
              onChange("networkType", value)
            }
          >
            <Option value="CREDIT">Credit</Option>
            <Option value="CASH">Cash</Option>
            <Option value="CORPORATE">Corporate</Option>
          </Select>
          <p className="text-red-500 text-xs mt-1">
            {errors?.networkType}
          </p>
        </div>

        {/* Plan Name */}
        <div>
          <label className="block mb-1 text-sm font-medium">
            Plan Name *
          </label>

          <Select
            showSearch
            allowClear
            value={data?.planName || undefined}
            placeholder="Search Agreement Name"
            filterOption={false}
            loading={planLoading}
            className="w-full"
            onSearch={(value) => {
              if (value?.length >= 3) {
                onPlanSearch?.(value);
              }
            }}
            onChange={(value, option: any) => {
              if (!value) {
                onChange("planName", "");
                onChange("planId", "");
                onChange("planDisplayId", "");
                return;
              }

              onChange("planName", value);
              onChange("planId", option?.data?.agreementId);
              onChange("planDisplayId", option?.data?.agreementDisplayId);
              onChange("visitCopay", option?.data?.dependentAgreementPercentage > 0 ? option?.data?.dependentAgreementPercentage : option?.data?.sponsershipPercentage);
            }}
          >
            {planOptions?.map((plan: any) => (
              <Select.Option
                key={plan?.agreementId}
                value={plan?.agreementName}
                data={plan}
              >
                <Tooltip title={plan?.agreementName}>
                  <span>{plan?.agreementName}</span>
                </Tooltip>
              </Select.Option>
            ))}

          </Select>
          <p className="text-red-500 text-xs mt-1">
            {errors?.planName}
          </p>
        </div>

        {/* Plan Limit */}
        <div>
          <label className="block mb-1 text-sm font-medium">
            Plan Limit
          </label>

          <Input maxLength={10}
            disabled={disabled}
            value={data?.planLimit}
            onChange={(e) => {
              const value = e.target.value;
              if (
                value === "" ||
                REGEX.NUMERIC.test(value)
              ) {
                // debugger;
                if (Number(value) < Number(data?.availableLimit)) {
                  errors.planLimit = "Plan Limit should be greater than or equal to Available Limit ";
                  return;
                }
                onChange(
                  "planLimit",
                  value
                );
                errors.planLimit = "";
              } else {
                errors.planLimit =
                  "Only numerics allowed";
              }
            }}

          />
        </div>

        {/* Available Limit */}
        <div>
          <label className="block mb-1 text-sm font-medium">
            Available Limit
          </label>

          <Input maxLength={10}
            disabled={disabled}
            value={data?.availableLimit}
            onChange={(e) => {
              const value = e.target.value;
              if (
                value === "" ||
                REGEX.NUMERIC.test(value)
              ) {
                // debugger;
                if (Number(value) > Number(data?.planLimit)) {
                  errors.availableLimit = "Available limit should be less than or equal to Plan Limit ";
                  return;
                }
                onChange(
                  "availableLimit",
                  value
                );
                errors.availableLimit = "";
              } else {
                errors.availableLimit =
                  "Only numerics allowed";
              }
            }}
          />
        </div>

        {/* Copay */}
        <div>
          <label className="block mb-1 text-sm font-medium">
            Visit Co-Pay %
          </label>

          <Input maxLength={3}
            disabled={disabled}
            value={data?.visitCopay}
            max={100}
            min={0}
            onChange={(e) => {
              const value = e.target.value;
              if (
                value === "" ||
                REGEX.NUMERIC.test(value)
              ) {
                if (Number(value) > 100) {
                  errors.visitCopay =
                    "Accepted upto 100 %";
                  return;
                }
                onChange(
                  "visitCopay",
                  value
                );
                errors.visitCopay = "";
              } else {
                errors.visitCopay =
                  "Only numerics allowed";
              }
            }}
          />
        </div>

        {/* Member ID */}
        <div>
          <label className="block mb-1 text-sm font-medium">
            Member ID
          </label>

          <Input maxLength={20}
            disabled={disabled}
            value={data?.memberId}
            onChange={(e) => {
              const value = e.target.value;
              if (
                value === "" ||
                REGEX.NUMERIC.test(value)
              ) {
                onChange(
                  "memberId",
                  value
                );
                errors.memberId = "";
              } else {
                errors.memberId =
                  "Only numerics allowed";
              }
            }}

          />
        </div>

        {/* Policy Number */}
        <div>
          <label className="block mb-1 text-sm font-medium">
            Policy Number *
          </label>

          <Input
            maxLength={20}
            disabled={disabled}
            value={data?.policyNumber}
            onChange={(e) => {
              const value = e.target.value;
              if (
                REGEX.POLICY_NUMBER_INPUT
                  .test(value)
              ) {
                onChange(
                  "policyNumber",
                  value
                );
                errors.policyNumber = "";
              } else {
                errors.policyNumber =
                  "Only letters, numbers, / _ - allowed";
              }
            }}
          />
          <p className="text-red-500 text-xs mt-1">
            {errors?.policyNumber}
          </p>
        </div>

        {/* Prior Auth */}
        <div>
          <label className="block mb-1 text-sm font-medium">
            Prior Auth No
          </label>

          <Input maxLength={50}
            disabled={disabled}
            value={data?.priorAuthNo}
            onChange={(e) => {
              const value = e.target.value;
              if (
                value === "" ||
                REGEX.ALPHANUMERIC.test(value)
              ) {
                onChange(
                  "priorAuthNo",
                  value
                );
                errors.priorAuthNo = "";
              } else {
                errors.priorAuthNo =
                  "Only characters and numbers allowed";
              }
            }}
          />
        </div>

        {/* Relationship */}
        <div>
          <label className="block mb-1 text-sm font-medium">
            Relationship
          </label>

          <Input maxLength={50}
            disabled={disabled}
            value={data?.relationship}
            onChange={(e) =>
              onChange(
                "relationship",
                e.target.value
              )
            }
          />
        </div>
      </div>
    </Card>
  );
}