import React, { useState } from 'react';
import { Autocomplete, TextField } from '@mui/material';

const LanguageSearch = ({language, setLanguage}: any) => {
  const europeanLanguages = [
    'Albanian',
    'Basque',
    'Belarusian',
    'Bosnian',
    'Bulgarian',
    'Catalan',
    'Croatian',
    'Czech',
    'Danish',
    'Dutch',
    'English',
    'Estonian',
    'Finnish',
    'French',
    'Galician',
    'German',
    'Greek',
    'Hungarian',
    'Icelandic',
    'Irish',
    'Italian',
    'Latvian',
    'Lithuanian',
    'Luxembourgish',
    'Macedonian',
    'Maltese',
    'Montenegrin',
    'Norwegian',
    'Polish',
    'Portuguese',
    'Romanian',
    'Russian',
    'Serbian',
    'Slovak',
    'Slovenian',
    'Spanish',
    'Swedish',
    'Turkish',
    'Ukrainian',
    'Welsh',
  ];

  return (
    <Autocomplete
      value={language}
      onChange={(event, newValue: any) => {
        setLanguage(newValue);
      }}
      options={europeanLanguages}
      renderInput={(params) => (
        <TextField 
          {...params} 
          label="Target Language" 
          placeholder="Search languages..."
        />
      )}
      sx={{ width: '50%' }}
    />
  );
};

export default LanguageSearch;
