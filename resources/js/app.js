import Alpine from 'alpinejs';
import clock from './clock';

window.Alpine = Alpine;

Alpine.data('clock', clock);
Alpine.start();
