import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { Box, Button, CircularProgress, Container, FormControl, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material'
import axios from 'axios'

function App() {
  const [emailContent, setEmailContent] = useState('')
  const [tone, setTone] = useState('')
  const [loading, setLoading] = useState(false)
  const [generatedReply, setGeneratedReply] = useState('')
  const handleSubmit = async()=>{
    try{
      setLoading(true);
      // Debug: log payload before sending so we can confirm emailContent/tone
      console.log('Sending payload to backend:', { emailContent, tone });

      const response = await axios.post('http://localhost:8080/api/email/generate', {
        emailContent,
        tone
      });
      const data = response.data;
      if(response.status === 200){
        setGeneratedReply(typeof data === 'string' ? response.data : JSON.stringify(response.data));
      }else{
        alert(data.error || 'Failed to enhance email')
      }
    }catch(error){
      alert('Error enhancing email: '+error.message)
    }
    finally{
      setLoading(false)
    }
  };
  return (
   <Container maxWidth="md" sx={{py:4}}>
    <Typography variant="h3" align='center' gutterBottom>
      Smart Email Assistant
    </Typography>
    <Box sx={{mx:3}}>
      <TextField
      fullWidth
      multiline
      minRows={6}
      label="Compose your email..."
      variant="outlined"
      value={emailContent || ''}
      onChange={(e) => setEmailContent(e.target.value)}>
      </TextField>
    <FormControl minWidth sx={{mt:3}}>
      <InputLabel id="email-tone-label">Email Tone</InputLabel>
      <Select
        labelId="email-tone-label"
        id="email-tone-select"
        label="Email Tone"
        value={tone||''}
        onChange={(e)=>setTone(e.target.value)}
      >
        <MenuItem value="">None</MenuItem>
        <MenuItem value="formal">Formal</MenuItem>
        <MenuItem value="informal">Informal</MenuItem>
        <MenuItem value="friendly">Friendly</MenuItem>
        <MenuItem value="professional">Professional</MenuItem>
      </Select>
    </FormControl>
    <Button variant="contained" sx={{mt:3, ml:2}} 
    onClick={handleSubmit}
    disabled={!emailContent || loading}>
    {loading ?<CircularProgress size={24} />:"Generate Email"}
    </Button>
    </Box>
    <Box sx={{mx:3, mt:5}}>
      <TextField
      fullWidth
      multiline
      minRows={6}
      variant="outlined"
      value={generatedReply || ''}
      inputProps={{readOnly:true}}
      /* removed onChange: previously this wrote back into `emailContent`,
        which could overwrite the input state and lead to null values sent. */>
      </TextField>
      <Button variant="outlined" sx={{mt:3}}
      onClick={()=>{
        navigator.clipboard.writeText(generatedReply)
      }}
      disabled={!generatedReply}
      >
        Copy to Clipboard</Button>
    </Box>
   </Container>

  )
}

export default App
