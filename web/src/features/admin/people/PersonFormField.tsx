import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { PersonFieldDef } from "@/features/admin/people/role-config";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface PersonFormFieldProps {
  field: PersonFieldDef;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  register: UseFormRegister<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  errors: FieldErrors<any>;
}

// Shared by PersonForm (add/edit) and ProfilePage (edit self) so both render
// the same generic field set the same way — a fixed set of options is a
// Select, everything else is a free-text Input.
export function PersonFormField({ field, register, control, errors }: PersonFormFieldProps) {
  const error = errors[field.name];
  return (
    <div className="space-y-2">
      <Label htmlFor={field.name}>{field.label}</Label>
      {field.options ? (
        <Controller
          name={field.name}
          control={control}
          render={({ field: controllerField }) => (
            <Select value={controllerField.value} onValueChange={controllerField.onChange}>
              <SelectTrigger id={field.name} className="w-full">
                <SelectValue placeholder={`Choose ${field.label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {field.options!.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      ) : (
        <Input id={field.name} type={field.type ?? "text"} {...register(field.name)} />
      )}
      {error ? <p className="text-sm text-destructive">{String(error?.message)}</p> : null}
    </div>
  );
}
