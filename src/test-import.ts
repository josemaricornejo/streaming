import { Controller } from 'react-hook-form';

console.log('Controller type:', typeof Controller);
if (typeof Controller === 'undefined') {
  console.log('ERROR: Controller is undefined!');
} else {
  console.log('SUCCESS: Controller is defined.');
}
