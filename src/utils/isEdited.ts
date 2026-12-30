import type { Ref } from '../types';

import isCheckBoxInput from './isCheckBoxInput';
import isMultipleSelect from './isMultipleSelect';
import isRadioInput from './isRadioInput';

const isSelectEdited = (select: HTMLSelectElement) => {
  const options = [...select.options];

  return !select.multiple &&
    select.size < 2 &&
    !options.some((option) => option.defaultSelected)
    ? select.selectedIndex !==
        options.findIndex(
          (option) =>
            !option.disabled &&
            !option.parentElement?.matches('optgroup[disabled]'),
        )
    : options.some((option) => option.selected !== option.defaultSelected);
};

// Radios register one at a time, so look at the whole group: setting the
// default value into an untouched option would uncheck the one the user picked.
const isRadioGroupEdited = (radio: HTMLInputElement) =>
  !!radio.getRootNode &&
  [
    ...(radio.getRootNode() as ParentNode).querySelectorAll<HTMLInputElement>(
      'input[type="radio"]',
    ),
  ].some(
    (option) =>
      option.name === radio.name &&
      option.form === radio.form &&
      option.checked !== option.defaultChecked,
  );

export default (ref: Ref): boolean =>
  isCheckBoxInput(ref)
    ? ref.checked !== ref.defaultChecked
    : isRadioInput(ref)
      ? isRadioGroupEdited(ref)
      : ref.type === 'select-one' || isMultipleSelect(ref)
        ? isSelectEdited(ref as HTMLSelectElement)
        : ref.type !== 'range' &&
          ref.type !== 'color' &&
          'defaultValue' in ref &&
          ref.value !== ref.defaultValue;
