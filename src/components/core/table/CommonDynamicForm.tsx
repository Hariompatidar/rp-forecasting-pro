import React from 'react';
import { useForm, SubmitHandler, FieldValues, Controller } from 'react-hook-form';
import { z, ZodTypeAny } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '../../common/Button';
import Input from '../../common/Input';
import AsyncSelect, { Option } from '../../common/AsyncSelect';
import TextArea from '../../common/TextArea';
import Switch from '../../common/Switch';

export type FieldType = 'text' | 'number' | 'date' | 'select' | 'asyncSelect' | 'textarea' | 'switch';

interface BaseFieldConfig {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  validation?: ZodTypeAny;
  layout?: 'full' | 'half';
  dependsOn?: {
    field: string;
    condition: (value: any) => boolean;
  };
}

interface InputFieldConfig extends BaseFieldConfig {
  type: 'text' | 'number' | 'date';
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
}

interface SelectFieldConfig extends BaseFieldConfig {
  type: 'select';
  options?: { label: string; value: string | number }[];
  inputProps?: React.SelectHTMLAttributes<HTMLSelectElement>;
}

interface AsyncSelectFieldConfig extends BaseFieldConfig {
  type: 'asyncSelect';
  loadOptions: () => Promise<Option[]>;
  isMulti?: boolean;
  isClearable?: boolean;
}

interface TextAreaFieldConfig extends BaseFieldConfig {
  type: 'textarea';
  inputProps?: React.TextareaHTMLAttributes<HTMLTextAreaElement>;
}

interface SwitchFieldConfig extends BaseFieldConfig {
  type: 'switch';
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
}

export type FieldConfig = InputFieldConfig | SelectFieldConfig | AsyncSelectFieldConfig | TextAreaFieldConfig | SwitchFieldConfig;

export interface CommonDynamicFormProps {
  fields: FieldConfig[];
  initialValues?: Partial<FieldValues>;
  onSubmit: (values: FieldValues) => void;
  onCancel?: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  className?: string;
  onChange?: (values: FieldValues) => void;
}

function buildSchema(fields: FieldConfig[]) {
  const shape: Record<string, ZodTypeAny> = {};
  fields.forEach(field => {
    if (field.validation) {
      shape[field.name] = field.validation;
    } else {
      switch (field.type) {
        case 'number':
          shape[field.name] = z.coerce.number({ invalid_type_error: `${field.label} must be a number` }).optional();
          break;
        case 'date':
          shape[field.name] = z.string({ required_error: `${field.label} is required` }).optional();
          break;
        case 'asyncSelect':
          shape[field.name] = field.isMulti
            ? z.array(z.string()).optional()
            : z.string({ required_error: `${field.label} is required` }).optional();
          break;
        case 'textarea':
          shape[field.name] = z.string({ required_error: `${field.label} is required` }).optional();
          break;
        case 'switch':
          shape[field.name] = z.boolean().optional();
          break;
        default:
          shape[field.name] = z.string({ required_error: `${field.label} is required` }).optional();
      }
    }
  });
  return z.object(shape);
}

function CommonDynamicForm({
  fields,
  initialValues = {},
  onSubmit,
  onCancel,
  submitLabel = 'Submit',
  cancelLabel = 'Cancel',
  loading = false,
  className = '',
  onChange,
}: CommonDynamicFormProps) {
  const schema = React.useMemo(() => buildSchema(fields), [fields]);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
    control,
  } = useForm<FieldValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
  });

  const watchedValues = watch();

  React.useEffect(() => {
    if (onChange) {
      onChange(watchedValues);
    }
  }, [watchedValues, onChange]);

  React.useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  const _onSubmit: SubmitHandler<FieldValues> = (values) => {
    const transformedValues = { ...values };
    fields.forEach(field => {
      if (field.type === 'number' && transformedValues[field.name]) {
        transformedValues[field.name] = Number(transformedValues[field.name]);
      }
    });
    onSubmit(transformedValues);
  };

  const rows: FieldConfig[][] = [];
  let currentRow: FieldConfig[] = [];
  fields.forEach(field => {
    if (!field.dependsOn || field.dependsOn.condition(watchedValues[field.dependsOn.field])) {
      if (field.layout === 'half' && currentRow.length < 2) {
        currentRow.push(field);
      } else {
        if (currentRow.length > 0) {
          rows.push(currentRow);
          currentRow = [];
        }
        currentRow.push(field);
        rows.push(currentRow);
        currentRow = [];
      }
    }
  });
  if (currentRow.length > 0) {
    rows.push(currentRow);
  }

  return (
    <form
      onSubmit={handleSubmit(_onSubmit)}
      className={`space-y-2 p-4 bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 ${className}`}
    >
      {rows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className={`grid gap-3 ${row.length === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}
        >
          {row.map(field => {
            const isRequired = field.validation && !field.validation.isOptional();
            if (field.type === 'select') {
              return (
                <div key={field.name} className="space-y-1">
                  <label
                    className="text-sm font-medium text-neutral-700 dark:text-neutral-200"
                    htmlFor={field.name}
                  >
                    {field.label}
                    {isRequired && <sup className="text-error-500 ml-1 dark:text-error-400">*</sup>}
                  </label>
                  <select
                    {...register(field.name)}
                    className="w-full px-4 py-2.5 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-400 focus:border-transparent transition-colors disabled:opacity-50 text-sm"
                    defaultValue={initialValues[field.name] as any || ''}
                    disabled={loading}
                    {...field.inputProps}
                  >
                    <option value="">{field.placeholder || `Select ${field.label}`}</option>
                    {field.options?.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {errors[field.name]?.message && (
                    <span className="mt-1 text-xs text-error-500 dark:text-error-400">
                      {errors[field.name]?.message as string}
                    </span>
                  )}
                </div>
              );
            } else if (field.type === 'asyncSelect') {
              return (
                <AsyncSelect
                  key={field.name}
                  label={field.label}
                  star={isRequired}
                  name={field.name}
                  loadOptions={field.loadOptions}
                  isMulti={field.isMulti}
                  placeholder={field.placeholder || `Select ${field.label}`}
                  defaultValue={initialValues[field.name]}
                  isClearable={field.isClearable}
                  errors={errors[field.name]}
                  onChange={value => {
                    if (field.isMulti) {
                      setValue(field.name, (value as Option[])?.map(opt => opt.value) || []);
                    } else {
                      setValue(field.name, (value as Option)?.value || '');
                    }
                  }}
                  className="text-sm"
                  divClassName="w-full"
                />
              );
            } else if (field.type === 'textarea') {
              return (
                <TextArea
                  key={field.name}
                  {...register(field.name)}
                  label={field.label}
                  star={isRequired}
                  name={field.name}
                  placeholder={field.placeholder}
                  errors={errors[field.name]}
                  disabled={loading}
                  className="w-full px-4 py-2.5 text-sm"
                  divClassName="w-full"
                  {...field.inputProps}
                />
              );
            } else if (field.type === 'switch') {
              return (
                <Controller
                  key={field.name}
                  name={field.name}
                  control={control}
                  render={({ field: { onChange, value, name } }) => (
                    <Switch
                      label={field.label}
                      star={isRequired}
                      name={name}
                      checked={value || false}
                      onChange={onChange}
                      errors={errors[field.name]}
                      disabled={loading}
                      className=""
                      divClassName="w-full"
                      {...field.inputProps}
                    />
                  )}
                />
              );
            } else {
              return (
                <Input
                  key={field.name}
                  {...register(field.name, {
                    setValueAs: value =>
                      field.type === 'number' ? (value === '' ? undefined : Number(value)) : value,
                  })}
                  label={field.label}
                  star={isRequired}
                  type={field.type}
                  name={field.name}
                  placeholder={field.placeholder}
                  errors={errors[field.name]}
                  disabled={loading}
                  className="w-full px-4 py-2.5 text-sm"
                  divClassName="w-full"
                  {...field.inputProps}
                />
              );
            }
          })}
        </div>
      ))}
      <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-200 dark:border-neutral-700">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
            className="px-6 py-2 text-sm font-medium text-neutral-700 dark:text-neutral-200 border-neutral-300 dark:border-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
          >
            {cancelLabel}
          </Button>
        )}
        <Button
          type="submit"
          disabled={loading}
          variant="primary"
          className="px-6 py-2 text-sm font-medium"
        >
          {loading ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}

export default CommonDynamicForm;