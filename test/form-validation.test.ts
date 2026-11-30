import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatValidationMessage,
  uploadFileLimit,
  validateFormValues,
} from '@abdulmalik813/yourweb-core/lib/forms/validation';

const contactFields = [
  { blockType: 'text', name: 'name', label: 'Name', required: true },
  { blockType: 'email', name: 'email', label: 'Email', required: true },
  {
    blockType: 'select',
    name: 'type',
    label: 'What can we help with?',
    required: true,
    options: [
      { label: 'Tailoring', value: 'tailoring' },
      { label: 'Embroidery', value: 'embroidery' },
    ],
  },
  { blockType: 'date', name: 'preferredDate', label: 'Preferred date' },
  { blockType: 'time', name: 'preferredTime', label: 'Preferred time' },
  { blockType: 'textarea', name: 'message', label: 'Message', required: true },
  { blockType: 'upload', name: 'references', label: 'References', multiple: true, maxFiles: 3 },
  { blockType: 'message', name: 'intro' },
];

test('required fields and invalid email are rejected', () => {
  const errors = validateFormValues(contactFields, {
    name: '   ',
    email: 'nope',
    type: '',
    message: ' ',
    references: [],
  });

  assert.deepEqual(Object.keys(errors).sort(), ['email', 'message', 'name', 'type']);
  assert.equal(errors.name, 'Name is required.');
  assert.equal(errors.email, 'Enter a valid email address.');
  assert.equal(errors.type, 'What can we help with? is required.');
});

test('valid submission with empty optional fields passes', () => {
  const errors = validateFormValues(contactFields, {
    name: 'Ada',
    email: 'ada@example.ca',
    type: 'tailoring',
    preferredDate: '',
    preferredTime: '',
    message: 'Please shorten a hem.',
    references: [],
  });

  assert.deepEqual(errors, {});
});

test('type-specific values are checked', () => {
  const fields = [
    { blockType: 'number', name: 'quantity', label: 'Quantity' },
    { blockType: 'date', name: 'when', label: 'When' },
    { blockType: 'time', name: 'at', label: 'At' },
    {
      blockType: 'select',
      name: 'size',
      label: 'Size',
      options: [{ label: 'Small', value: 'small' }],
    },
  ];

  const errors = validateFormValues(fields, {
    quantity: 'lots',
    when: '2026-13-45',
    at: '25:90',
    size: 'enormous',
  });

  assert.equal(errors.quantity, 'Enter a number.');
  assert.equal(errors.when, 'Enter a valid date.');
  assert.equal(errors.at, 'Enter a valid time.');
  assert.equal(errors.size, 'Choose one of the available options.');

  assert.deepEqual(
    validateFormValues(fields, { quantity: '3', when: '2026-11-15', at: '14:30', size: 'small' }),
    {},
  );
});

test('optional empty values skip format checks', () => {
  const fields = [
    { blockType: 'email', name: 'email', label: 'Email' },
    { blockType: 'date', name: 'when', label: 'When' },
    { blockType: 'number', name: 'quantity', label: 'Quantity' },
  ];

  assert.deepEqual(validateFormValues(fields, { email: '', when: '', quantity: '' }), {});
});

test('upload fields enforce required and the file limit', () => {
  const errors = validateFormValues(
    [{ blockType: 'upload', name: 'references', label: 'References', required: true, multiple: true, maxFiles: 2 }],
    { references: [] },
  );
  assert.equal(errors.references, 'References is required.');

  const tooMany = validateFormValues(
    [{ blockType: 'upload', name: 'references', label: 'References', multiple: true, maxFiles: 2 }],
    { references: [1, 2, 3] },
  );
  assert.equal(tooMany.references, 'References allows up to 2 files.');

  const single = validateFormValues(
    [{ blockType: 'upload', name: 'photo', label: 'Photo', multiple: true }],
    { photo: [1, 2, 3, 4] },
  );
  assert.equal(single.photo, 'Photo allows up to 3 files.');

  assert.equal(uploadFileLimit({ multiple: false, maxFiles: 9 }), 1);
  assert.equal(uploadFileLimit({ multiple: true, maxFiles: 5 }), 5);
  assert.equal(uploadFileLimit({ multiple: true }), 3);
});

test('required checkbox must be checked', () => {
  const fields = [{ blockType: 'checkbox', name: 'consent', label: 'I agree', required: true }];

  assert.equal(validateFormValues(fields, { consent: false }).consent, 'I agree is required.');
  assert.deepEqual(validateFormValues(fields, { consent: true }), {});
});

test('validation messages are summarised for API errors', () => {
  assert.equal(formatValidationMessage({}), '');
  assert.equal(formatValidationMessage({ name: 'Name is required.' }), 'Name is required.');
  assert.equal(
    formatValidationMessage({ name: 'Name is required.', email: 'Enter a valid email address.' }),
    'Please fix the following: Name is required. Enter a valid email address.',
  );
});
