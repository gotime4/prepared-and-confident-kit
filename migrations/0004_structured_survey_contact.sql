-- Convert the community readiness campaign's combined contact answer into
-- structured name, email, and phone fields without losing legacy responses.
UPDATE survey_campaigns
SET questions_json = json_set(
      questions_json,
      '$[9].type', 'contact_info',
      '$[9].prompt', 'Contact information',
      '$[9].description', 'Please enter your name. Email and phone are optional.',
      '$[9].required', json('true')
    ),
    settings_json = json_set(
      settings_json,
      '$.privacyNote',
      'Responses are visible to the campaign organizer. Your name is required; email and phone are optional. Share only broad categories, not exact locations, quantities, access codes, security details, sensitive medical information, or private Church information.'
    ),
    updated_at = CURRENT_TIMESTAMP
WHERE id = '38428148-96ba-43b7-8004-4eaa3a98e0e4'
  AND json_extract(questions_json, '$[9].id') = 'contact';

UPDATE survey_responses
SET answers_json = json_set(
      answers_json,
      '$.contact',
      json_object(
        'name', trim(rtrim(json_extract(answers_json, '$.contact'), ', ')),
        'email', '',
        'phone', ''
      )
    )
WHERE campaign_id = '38428148-96ba-43b7-8004-4eaa3a98e0e4'
  AND json_type(answers_json, '$.contact') = 'text';
