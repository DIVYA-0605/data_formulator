// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

import React, { FC, useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Chip,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    CircularProgress,
    Alert,
    Divider,
    Card,
    CardContent
} from '@mui/material';
import {
    Insights as InsightsIcon,
    TrendingUp as TrendingUpIcon,
    QuestionAnswer as QuestionAnswerIcon,
    Close as CloseIcon,
    CheckCircle as CheckCircleIcon,
    Error as ErrorIcon
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { DataFormulatorState, dfSelectors } from '../app/dfSlice';
import { getUrls } from '../app/utils';

interface DataInsightsDialogProps {
    open: boolean;
    onClose: () => void;
    question: string;
    tableId: string;
}

interface DataInsights {
    answer: string;
    key_statistics: Record<string, any>;
    data_analysis: string;
    insights: string[];
    follow_up_questions: string[];
}

export const DataInsightsDialog: FC<DataInsightsDialogProps> = ({ 
    open, 
    onClose, 
    question, 
    tableId 
}) => {
    const [insights, setInsights] = useState<DataInsights | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const tables = useSelector((state: DataFormulatorState) => state.tables);
    const activeModel = useSelector(dfSelectors.getActiveModel);
    
    const currentTable = tables.find(t => t.id === tableId);

    useEffect(() => {
        console.log('useEffect triggered:', { open, question: question?.substring(0, 50), tableId, hasTable: !!currentTable, activeModel });
        if (open && question && currentTable && activeModel) {
            fetchInsights();
        } else {
            console.log('Missing required data:', { 
                open, 
                hasQuestion: !!question, 
                hasTable: !!currentTable, 
                hasModel: !!activeModel 
            });
        }
    }, [open, question, tableId]);

    const fetchInsights = async () => {
        setLoading(true);
        setError(null);
        
        console.log('Fetching insights for question:', question);
        console.log('Table:', currentTable?.id);
        console.log('Active model:', activeModel);
        
        try {
            // Validate that we have data before making the request
            if (!currentTable?.rows || currentTable.rows.length === 0) {
                setError('No data available in the selected table');
                return;
            }
            
            const requestBody = {
                input_tables: [{
                    name: currentTable.id,
                    rows: currentTable.rows
                }],
                question: question,
                model: activeModel
            };
            
            console.log('Request body:', requestBody);
            console.log('Table rows length:', currentTable?.rows?.length);
            console.log('Table rows sample:', currentTable?.rows?.slice(0, 2));
            console.log('Active model object:', activeModel);
            console.log('Model type:', typeof activeModel);
            
            const response = await fetch(getUrls().DATA_INSIGHTS, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            console.log('Response status:', response.status);
            
            const data = await response.json();
            console.log('Response data:', data);
            
            if (data.status === 'ok' && data.insights) {
                setInsights(data.insights);
                console.log('Insights set successfully:', data.insights);
            } else {
                const errorMsg = data.content || data.error || 'Failed to get insights';
                setError(errorMsg);
                console.error('API returned error:', data);
            }
        } catch (err) {
            const errorMsg = 'Network error occurred while fetching insights';
            setError(errorMsg);
            console.error('Error fetching insights:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setInsights(null);
        setError(null);
        onClose();
    };

    return (
        <Dialog 
            open={open} 
            onClose={handleClose}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1,
                borderBottom: '1px solid rgba(0, 0, 0, 0.12)'
            }}>
                <InsightsIcon color="primary" />
                <Typography variant="h6">Data Insights</Typography>
                <Button
                    onClick={handleClose}
                    sx={{ marginLeft: 'auto' }}
                    startIcon={<CloseIcon />}
                >
                    Close
                </Button>
            </DialogTitle>
            
            <DialogContent sx={{ padding: 3 }}>
                {/* Question */}
                <Box sx={{ marginBottom: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'primary.main', marginBottom: 1 }}>
                        Question:
                    </Typography>
                    <Typography variant="body1" sx={{ fontStyle: 'italic' }}>
                        {question}
                    </Typography>
                </Box>

                {loading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', padding: 4 }}>
                        <CircularProgress />
                        <Typography sx={{ marginLeft: 2 }}>Analyzing data...</Typography>
                    </Box>
                )}

                {error && (
                    <Alert severity="error" sx={{ marginBottom: 2 }}>
                        {error}
                    </Alert>
                )}

                {!loading && !error && !insights && (
                    <Alert severity="info" sx={{ marginBottom: 2 }}>
                        No insights available. Please check the console for debugging information.
                    </Alert>
                )}

                {insights && (
                    <Box>
                        {/* Answer */}
                        <Card sx={{ marginBottom: 3, backgroundColor: 'rgba(25, 118, 210, 0.04)' }}>
                            <CardContent>
                                <Typography variant="h6" sx={{ fontWeight: 600, marginBottom: 2, color: 'primary.main' }}>
                                    Answer
                                </Typography>
                                <Typography variant="body1">
                                    {insights.answer}
                                </Typography>
                            </CardContent>
                        </Card>

                        {/* Key Statistics */}
                        {Object.keys(insights.key_statistics).length > 0 && (
                            <Box sx={{ marginBottom: 3 }}>
                                <Typography variant="h6" sx={{ fontWeight: 600, marginBottom: 2 }}>
                                    Key Statistics
                                </Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                    {Object.entries(insights.key_statistics).map(([key, value]) => (
                                        <Chip
                                            key={key}
                                            label={`${key}: ${value}`}
                                            variant="outlined"
                                            color="primary"
                                            sx={{ fontWeight: 500 }}
                                        />
                                    ))}
                                </Box>
                            </Box>
                        )}

                        {/* Data Analysis */}
                        <Box sx={{ marginBottom: 3 }}>
                            <Typography variant="h6" sx={{ fontWeight: 600, marginBottom: 2 }}>
                                Analysis Method
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {insights.data_analysis}
                            </Typography>
                        </Box>

                        {/* Insights */}
                        {insights.insights.length > 0 && (
                            <Box sx={{ marginBottom: 3 }}>
                                <Typography variant="h6" sx={{ fontWeight: 600, marginBottom: 2 }}>
                                    Key Insights
                                </Typography>
                                <List dense>
                                    {insights.insights.map((insight, index) => (
                                        <ListItem key={index} sx={{ paddingLeft: 0 }}>
                                            <ListItemIcon sx={{ minWidth: 32 }}>
                                                <CheckCircleIcon color="primary" fontSize="small" />
                                            </ListItemIcon>
                                            <ListItemText 
                                                primary={insight}
                                                primaryTypographyProps={{ variant: 'body2' }}
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            </Box>
                        )}

                        {/* Follow-up Questions */}
                        {insights.follow_up_questions.length > 0 && (
                            <Box>
                                <Typography variant="h6" sx={{ fontWeight: 600, marginBottom: 2 }}>
                                    Related Questions to Explore
                                </Typography>
                                <List dense>
                                    {insights.follow_up_questions.map((followUpQuestion, index) => (
                                        <ListItem key={index} sx={{ paddingLeft: 0 }}>
                                            <ListItemIcon sx={{ minWidth: 32 }}>
                                                <QuestionAnswerIcon color="primary" fontSize="small" />
                                            </ListItemIcon>
                                            <ListItemText 
                                                primary={followUpQuestion}
                                                primaryTypographyProps={{ variant: 'body2' }}
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            </Box>
                        )}
                    </Box>
                )}
            </DialogContent>
        </Dialog>
    );
};
