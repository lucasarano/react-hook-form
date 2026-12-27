import React from 'react';
import { act, render, waitFor } from '@testing-library/react';

import { useFieldArray } from '../../useFieldArray';
import { useForm } from '../../useForm';

describe('useFieldArray with a null default value', () => {
  it('mounting over a null default must not dirty the form', async () => {
    let snapshot: any = {};
    const Component = () => {
      const { register, control, setValue, getValues, formState } = useForm<{
        name: string;
        listField: { a: string }[] | null;
      }>({
        defaultValues: {
          name: 'a',
          listField: null,
        },
      });
      const { fields } = useFieldArray({
        control,
        name: 'listField',
      });
      // subscribe: reading these in render subscribes the component
      snapshot = {
        values: getValues(),
        isDirty: formState.isDirty,
        dirtyFields: formState.dirtyFields,
        setValue,
        fieldCount: fields.length,
      };
      return (
        <form>
          <input {...register('name')} />
          {fields.map((field, i) => (
            <input key={field.id} {...register(`listField.${i}.a` as const)} />
          ))}
        </form>
      );
    };

    render(<Component />);

    // mount: values must still be null, form pristine
    expect(snapshot.values.listField).toEqual(null);
    expect(snapshot.isDirty).toEqual(false);
    expect(snapshot.dirtyFields).toEqual({});
    expect(snapshot.fieldCount).toEqual(0);

    // touch an unrelated field then revert it
    act(() => {
      snapshot.setValue('name', 'b', { shouldDirty: true });
    });

    await waitFor(() => {
      expect(snapshot.isDirty).toEqual(true);
    });

    act(() => {
      snapshot.setValue('name', 'a', { shouldDirty: true });
    });

    await waitFor(() => {
      // user never touched listField: form must be clean again
      expect(snapshot.isDirty).toEqual(false);
    });
    expect(snapshot.dirtyFields).toEqual({});
    expect(snapshot.values.listField).toEqual(null);
  });

  it('keep dirtyFields per row when rows are added to a null default', () => {
    let snapshot: any = {};
    const Component = () => {
      const { register, control, getFieldState, formState } = useForm<{
        listField: { a: string }[] | null;
      }>({
        defaultValues: {
          listField: null,
        },
      });
      const { fields, append } = useFieldArray({
        control,
        name: 'listField',
      });
      snapshot = {
        dirtyFields: formState.dirtyFields,
        getFieldState,
        append,
      };
      return (
        <form>
          {fields.map((field, i) => (
            <input key={field.id} {...register(`listField.${i}.a` as const)} />
          ))}
        </form>
      );
    };

    render(<Component />);

    act(() => {
      snapshot.append({ a: '' });
    });

    expect(snapshot.dirtyFields).toEqual({ listField: [{ a: true }] });
    expect(snapshot.getFieldState('listField.0.a').isDirty).toEqual(true);

    act(() => {
      snapshot.append({ a: '' });
    });

    expect(snapshot.dirtyFields).toEqual({
      listField: [{ a: true }, { a: true }],
    });
  });

  it('keep rows added to a null default when values update with keepDirtyValues', () => {
    type FormValues = { name: string; listField: { a: string }[] | null };
    let snapshot: any = {};
    const Component = ({ values }: { values: FormValues }) => {
      const { register, control, getValues, formState } = useForm<FormValues>({
        values,
        resetOptions: { keepDirtyValues: true },
      });
      const { fields, append } = useFieldArray({
        control,
        name: 'listField',
      });
      // keepDirtyValues works from dirtyFields, so subscribe to it
      snapshot = {
        dirtyFields: formState.dirtyFields,
        getValues,
        append,
      };
      return (
        <form>
          {fields.map((field, i) => (
            <input key={field.id} {...register(`listField.${i}.a` as const)} />
          ))}
        </form>
      );
    };

    const { rerender } = render(
      <Component values={{ name: 'a', listField: null }} />,
    );

    act(() => {
      snapshot.append({ a: 'x' });
    });

    rerender(<Component values={{ name: 'b', listField: null }} />);

    expect(snapshot.getValues()).toEqual({
      name: 'b',
      listField: [{ a: 'x' }],
    });
  });
});
