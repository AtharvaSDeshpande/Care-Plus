import { useState } from 'react';
import {
  Box,
  Container,
  Stack,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Grid,
} from '@mui/material';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';

const FAQS = [
  {
    q: 'Is Care available in my city?',
    a: 'Right now Care serves Bengaluru, Mumbai, Delhi NCR, Hyderabad, and Pune — with 38-minute home visits in most pin codes. New cities are rolling out every few months. Type your pin code on the app to check.',
  },
  {
    q: 'Can I add my parents and kids to my plan?',
    a: 'Yes. The Family plan covers up to 4 family members, including parents who live in a different city. Each member gets their own profile, their own records, and you choose what you want to see.',
  },
  {
    q: 'Will my health data stay private?',
    a: 'Always. Your reports are encrypted on your device and our secure storage — no one else, including your doctor, can see them unless you share access. Care is ABDM-certified and ISO 27001 audited.',
  },
  {
    q: 'How do I pay? Can I use UPI?',
    a: 'Yes. We accept UPI (GPay, PhonePe, Paytm, BHIM), all major debit/credit cards, and net banking. You can also pay cash to the lab partner at the time of the visit.',
  },
  {
    q: "What if I'm not happy with the service?",
    a: 'Cancel any time — no questions asked. If you cancel inside the first 14 days, you pay nothing. After that we refund the unused portion of your plan within 5 working days.',
  },
  {
    q: 'Do you offer support in Hindi and other languages?',
    a: 'Yes. Our care team supports Hindi, English, Kannada, Tamil, Telugu, Marathi, and Bengali — on WhatsApp and phone, 7 AM to 11 PM, every day.',
  },
];

export const FAQ = () => {
  const [open, setOpen] = useState(0);
  return (
    <Box sx={{ py: { xs: 8, md: 12 }, background: '#f5f7f8' }}>
      <Container maxWidth="md">
        <Stack alignItems="center" spacing={1.4} sx={{ textAlign: 'center', mb: { xs: 4, md: 5 } }}>
          <Typography variant="overline" sx={{ color: 'primary.main' }}>
            Common questions
          </Typography>
          <Typography
            variant="h2"
            sx={{ color: 'secondary.main', fontSize: { xs: '1.8rem', md: '2.2rem' } }}
          >
            Quick answers to what people ask first.
          </Typography>
        </Stack>

        <Grid container spacing={1.4}>
          {FAQS.map((f, idx) => (
            <Grid item xs={12} key={f.q}>
              <Accordion
                expanded={open === idx}
                onChange={() => setOpen(open === idx ? -1 : idx)}
                disableGutters
                square={false}
                sx={{
                  borderRadius: 3,
                  background: 'white',
                  border: '1px solid rgba(38,50,56,0.06)',
                  boxShadow: 'none',
                  '&::before': { display: 'none' },
                  '&.Mui-expanded': {
                    borderColor: 'rgba(0,121,107,0.3)',
                    boxShadow: '0 18px 36px -28px rgba(38,50,56,0.3)',
                  },
                  overflow: 'hidden',
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreRoundedIcon />}
                  sx={{
                    px: 2.5,
                    py: 0.5,
                    '& .MuiAccordionSummary-content': { my: 1.8 },
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 600, color: 'secondary.main' }}
                  >
                    {f.q}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ px: 2.5, pt: 0, pb: 2.4 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: 'text.secondary', lineHeight: 1.6 }}
                  >
                    {f.a}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            </Grid>
          ))}
        </Grid>

        <Typography
          variant="body2"
          color="text.secondary"
          align="center"
          sx={{ mt: 4 }}
        >
          Still have a question?{' '}
          <Box
            component="a"
            href="https://wa.me/919876543210"
            target="_blank"
            rel="noopener"
            sx={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none' }}
          >
            WhatsApp us anytime
          </Box>{' '}
          — we answer in under 2 minutes.
        </Typography>
      </Container>
    </Box>
  );
};
