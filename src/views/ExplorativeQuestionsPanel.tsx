// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

import React, { FC, useState } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Chip,
    IconButton,
    Tooltip,
    Collapse,
    Button,
    Divider,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    ListItemIcon
} from '@mui/material';
import {
    QuestionAnswer as QuestionAnswerIcon,
    ExpandMore as ExpandMoreIcon,
    ExpandLess as ExpandLessIcon,
    Lightbulb as LightbulbIcon,
    PlayArrow as PlayArrowIcon
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { DataFormulatorState } from '../app/dfSlice';
import { DictTable } from '../components/ComponentType';

interface ExplorativeQuestionsPanelProps {
    tableId: string;
    onQuestionClick?: (question: string) => void;
    sx?: any;
}

export const ExplorativeQuestionsPanel: FC<ExplorativeQuestionsPanelProps> = ({ 
    tableId, 
    onQuestionClick,
    sx 
}) => {
    const [expanded, setExpanded] = useState(true);
    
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
        <Card 
            variant="outlined" 
            sx={{ 
                ...sx,
                marginBottom: 2,
                backgroundColor: 'rgba(25, 118, 210, 0.04)',
                borderColor: 'primary.light'
            }}
        >
            <CardContent sx={{ padding: '12px 16px' }}>
                <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    marginBottom: expanded ? 1 : 0
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LightbulbIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                            Exploratory Questions
                        </Typography>
                        <Chip 
                            label={explorativeQuestions.length} 
                            size="small" 
                            sx={{ 
                                backgroundColor: 'primary.main', 
                                color: 'white',
                                fontSize: '0.7rem',
                                height: 20
                            }} 
                        />
                    </Box>
                    <IconButton 
                        size="small" 
                        onClick={handleToggleExpand}
                        sx={{ color: 'primary.main' }}
                    >
                        {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    </IconButton>
                </Box>
                
                <Collapse in={expanded}>
                    <Divider sx={{ marginBottom: 1 }} />
                    <Typography variant="caption" sx={{ color: 'text.secondary', marginBottom: 1, display: 'block' }}>
                        Click on any question below to generate a visualization:
                    </Typography>
                    
                    <List dense sx={{ padding: 0 }}>
                        {explorativeQuestions.map((question, index) => (
                            <ListItem 
                                key={index} 
                                sx={{ 
                                    padding: 0, 
                                    marginBottom: 0.5,
                                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                                    borderRadius: 1,
                                    border: '1px solid rgba(0, 0, 0, 0.08)'
                                }}
                            >
                                <ListItemButton
                                    onClick={() => handleQuestionClick(question)}
                                    sx={{ 
                                        padding: '8px 12px',
                                        borderRadius: 1,
                                        '&:hover': {
                                            backgroundColor: 'rgba(25, 118, 210, 0.08)',
                                        }
                                    }}
                                >
                                    <ListItemIcon sx={{ minWidth: 32 }}>
                                        <QuestionAnswerIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={
                                            <Typography 
                                                variant="body2" 
                                                sx={{ 
                                                    fontSize: '0.875rem',
                                                    lineHeight: 1.4,
                                                    color: 'text.primary'
                                                }}
                                            >
                                                {question}
                                            </Typography>
                                        }
                                    />
                                    <PlayArrowIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                    
                    <Box sx={{ marginTop: 1, display: 'flex', justifyContent: 'center' }}>
                        <Tooltip title="Generate a random exploratory question">
                            <Button
                                variant="outlined"
                                size="small"
                                onClick={() => {
                                    const randomIndex = Math.floor(Math.random() * explorativeQuestions.length);
                                    handleQuestionClick(explorativeQuestions[randomIndex]);
                                }}
                                sx={{ 
                                    fontSize: '0.75rem',
                                    textTransform: 'none',
                                    borderColor: 'primary.light',
                                    color: 'primary.main'
                                }}
                            >
                                Try Random Question
                            </Button>
                        </Tooltip>
                    </Box>
                </Collapse>
            </CardContent>
        </Card>
    );
};

