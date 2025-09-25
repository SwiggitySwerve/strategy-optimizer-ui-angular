import { trigger, state, style, transition, animate } from '@angular/animations';

export const dashboardAnimations = [
  trigger('fadeIn', [
    state('void', style({ opacity: 0 })),
    transition('void => *', [
      animate('300ms ease-in')
    ])
  ]),

  trigger('slideInFromLeft', [
    state('void', style({ transform: 'translateX(-100%)', opacity: 0 })),
    transition('void => *', [
      animate('400ms ease-out')
    ])
  ]),

  trigger('slideInFromRight', [
    state('void', style({ transform: 'translateX(100%)', opacity: 0 })),
    transition('void => *', [
      animate('400ms ease-out')
    ])
  ]),

  trigger('bounce', [
    transition('* => *', [
      animate('300ms ease-in-out', style({ transform: 'scale(1.1)' })),
      animate('300ms ease-in-out', style({ transform: 'scale(1)' }))
    ])
  ])
];