// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

import React, { FC, useState } from 'react';
import {
    Box,
    Chip,
    IconButton,
    Tooltip,
    Collapse,
    Typography,
    Divider
} from '@mui/material';
import {
    QuestionAnswer as QuestionAnswerIcon,
    ExpandMore as ExpandMoreIcon,
    ExpandLess as ExpandLessIcon,
    Lightbulb as LightbulbIcon
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { DataFormulatorState } from '../app/dfSlice';

interface ExplorativeQuestionsCompactProps {
    tableId: string;
    onQuestionClick?: (question: string) => void;
    sx?: any;
}

export const ExplorativeQuestionsCompact: FC<ExplorativeQuestionsCompactProps> = ({ 
    tableId, 
    onQuestionClick,
    sx 
}) => {
    const [expanded, setExpanded] = useState(false);
    
    const tables = useSelector((state: DataFormulatorState) => state.tables);
    const currentTable = tables.find(t => t.id === tableId);
    
    const explorativeQuestions = currentTable?.explorativeQuestions || [];
    
    if (explorativeQuestions.length === 0) {
        return null; // Don't render if no questions available
    }

    const handleQuestionClick = (question: string) => {
        if (onQuestionClick) {
            onQuestionClick(question);
        }
    };

    const handleToggleExpand = () => {
        setExpanded(!expanded);
    };

    return (
        <Box sx={{ ...sx }}>
            <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                padding: '4px 8px',
                backgroundColor: 'rgba(25, 118, 210, 0.04)',
                borderRadius: 1,
                border: '1px solid rgba(25, 118, 210, 0.2)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LightbulbIcon sx={{ color: 'primary.main', fontSize: 16 }} />
                    <Typography variant="caption" sx={{ fontWeight: 600, color: 'primary.main' }}>
                        Exploratory Questions
                    </Typography>
                    <Chip 
                        label={explorativeQuestions.length} 
                        size="small" 
                        sx={{ 
                            backgroundColor: 'primary.main', 
                            color: 'white',
                            fontSize: '0.6rem',
                            height: 16
                        }} 
                    />
                </Box>
                <IconButton 
                    size="small" 
                    onClick={handleToggleExpand}
                    sx={{ color: 'primary.main', padding: 0 }}
                >
                    {expanded ? <ExpandLessIcon sx={{ fontSize: 16 }} /> : <ExpandMoreIcon sx={{ fontSize: 16 }} />}
                </IconButton>
            </Box>
            
            <Collapse in={expanded}>
                <Divider sx={{ marginTop: 1 }} />
                <Box sx={{ padding: '4px 8px' }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', marginBottom: 1 }}>
                        Click to generate visualization:
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        {explorativeQuestions.map((question, index) => (
                            <Box
                                key={index}
                                onClick={() => handleQuestionClick(question)}
                                sx={{ 
                                    padding: '6px 8px',
                                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                    borderRadius: 1,
                                    border: '1px solid rgba(0, 0, 0, 0.1)',
                                    cursor: 'pointer',
                                    fontSize: '0.75rem',
                                    lineHeight: 1.3,
                                    '&:hover': {
                                        backgroundColor: 'rgba(25, 118, 210, 0.08)',
                                        borderColor: 'primary.main'
                                    }
                                }}
                            >
                                <Typography variant="caption" sx={{ fontWeight: 600, color: 'primary.main' }}>
                                    Q{index + 1}:
                                </Typography>
                                <Typography variant="caption" sx={{ color: 'text.primary', display: 'block' }}>
                                    {question}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                </Box>
            </Collapse>
        </Box>
    );
};
