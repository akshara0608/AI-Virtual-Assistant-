
import React from 'react';

export const SendIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
  </svg>
);

export const ShoppingCartIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className={className}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c.51 0 .962-.343 1.087-.835l1.823-6.471a.75.75 0 00-.23-.889l-4.5-4.5a.75.75 0 00-.53-.22H5.25M7.5 14.25L5.106 5.165m0 0a.75.75 0 01.11-.532l1.62-1.62a.75.75 0 01.53-.22h7.5a.75.75 0 01.53.22l1.62 1.62a.75.75 0 01.11.532l-1.876 6.881M7.5 14.25h-2.586a.75.75 0 00-.75.75v3.375c0 .414.336.75.75.75h2.586a.75.75 0 00.75-.75V15a.75.75 0 00-.75-.75z"
    />
  </svg>
);

export const BotIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M4.5 3.75a3 3 0 00-3 3v10.5a3 3 0 003 3h15a3 3 0 003-3V6.75a3 3 0 00-3-3h-15zm4.125 3a3.375 3.375 0 000 6.75A3.375 3.375 0 008.625 6.75zM15.375 6.75a3.375 3.375 0 000 6.75A3.375 3.375 0 0015.375 6.75zM16.5 15.375a.75.75 0 00-1.5 0v.75a.75.75 0 001.5 0v-.75zM8.25 15.375a.75.75 0 011.5 0v.75a.75.75 0 01-1.5 0v-.75z" clipRule="evenodd" />
        <path d="M9 18.75a.75.75 0 000 1.5h6a.75.75 0 000-1.5H9z" />
    </svg>
);

export const UserIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
    </svg>
);
