import { DevTool } from '../devtools';
import type { Resolver } from '../types';
import { useForm } from '../useForm';

/** {@link DevTool} */ {
  /** it should accept the control of a form whose resolver transforms values */ {
    /* eslint-disable react-hooks/rules-of-hooks */
    const resolver = {} as Resolver<{ age: string }, unknown, { age: number }>;
    const { control } = useForm({ resolver });

    DevTool({ control });
  }

  /** it should accept the control of a form without a transform */ {
    /* eslint-disable react-hooks/rules-of-hooks */
    const { control } = useForm<{ age: string }>();

    DevTool({ control });
  }
}
