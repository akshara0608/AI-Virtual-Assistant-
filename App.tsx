import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { ChatMessage, CartItem, Product, AIAction } from './types';
import { loadProductCatalog } from './services/shopifyService';
import { getAIResponse } from './services/geminiService';
import ProductCard from './components/ProductCard';
import { SendIcon, BotIcon, UserIcon, ShoppingCartIcon } from './components/icons';

const App: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [userInput, setUserInput] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isFetchingProducts, setIsFetchingProducts] = useState<boolean>(true);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const { products: fetchedProducts, message } = await loadProductCatalog();
                setProducts(fetchedProducts);
                setMessages([{
                    id: 'init',
                    sender: 'ai',
                    text: message
                }]);
            } catch (error) {
                console.error("Failed to load product catalog:", error);
                setMessages([{
                    id: 'init-error',
                    sender: 'ai',
                    text: "An unexpected error occurred while loading our products. Please try refreshing the page."
                }]);
            } finally {
                setIsFetchingProducts(false);
            }
        };
        loadProducts();
    }, []);

    const processAIAction = useCallback((action: AIAction) => {
        const { reply, action: actionType, params } = action;

        const aiMessage: ChatMessage = {
            id: Date.now().toString(),
            sender: 'ai',
            text: reply
        };

        if (actionType === 'RECOMMEND' && params.productIds) {
            const recommendedProducts = products.filter(p => params.productIds.includes(p.id));
            if (recommendedProducts.length > 0) {
                aiMessage.products = recommendedProducts;
            }
        }
        
        setMessages(prev => [...prev, aiMessage]);

        switch (actionType) {
            case 'ADD_TO_CART':
                if(params.productId && params.size) {
                    const productToAdd = products.find(p => p.id === params.productId);
                    if (productToAdd) {
                        setCart(prevCart => {
                            const existingItem = prevCart.find(item => item.product.id === params.productId && item.size === params.size);
                            if (existingItem) {
                                return prevCart.map(item => item.product.id === params.productId && item.size === params.size ? { ...item, quantity: item.quantity + 1 } : item);
                            } else {
                                return [...prevCart, { product: productToAdd, quantity: 1, size: params.size }];
                            }
                        });
                    }
                }
                break;
            
            case 'REMOVE_FROM_CART':
                if(params.productId) {
                    setCart(prevCart => prevCart.filter(item => item.product.id !== params.productId));
                }
                break;

            case 'UPDATE_CART':
                 if(params.productId && params.quantity) {
                    setCart(prevCart => prevCart.map(item => item.product.id === params.productId ? { ...item, quantity: params.quantity } : item));
                 }
                break;

            case 'CHECKOUT':
                // In a real app, this would redirect to a checkout page.
                alert('Proceeding to checkout with ' + cart.length + ' items!');
                break;

            default:
                // For MESSAGE, VIEW_CART, ERROR, we just display the reply which is already done.
                break;
        }

    }, [products, cart.length]);


    const handleUserInput = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || isLoading || isFetchingProducts) return;

        const userMessage: ChatMessage = { id: Date.now().toString(), sender: 'user', text: userInput };
        setMessages(prev => [...prev, userMessage]);
        setUserInput('');
        setIsLoading(true);

        const chatHistory = messages.map((msg): { role: 'user' | 'model'; parts: { text: string }[] } => ({
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text || '' }]
        }));

        const fullPrompt = `Current Cart: ${JSON.stringify(cart)}\n\nUser message: "${userInput}"`;

        try {
            const aiAction = await getAIResponse(fullPrompt, chatHistory, products);
            processAIAction(aiAction);
        } catch (error) {
            console.error("Failed to get AI response:", error);
            const errorMessage: ChatMessage = {
                id: Date.now().toString(),
                sender: 'ai',
                text: "I'm sorry, I encountered an error. Please try again."
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };
    
    const totalCartPrice = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

    return (
        <div className="h-screen w-screen bg-gray-100 flex flex-col md:flex-row font-sans">
            {/* Main Chat Area */}
            <main className="flex-1 flex flex-col h-full">
                <header className="bg-white border-b border-gray-200 p-4 shadow-sm">
                    <h1 className="text-2xl font-bold text-gray-800 text-center">AI Shopping Assistant</h1>
                </header>
                
                <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
                    {isFetchingProducts && (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center text-gray-500">
                                <p className="text-lg">Connecting to the boutique...</p>
                            </div>
                        </div>
                    )}
                    {!isFetchingProducts && messages.map((msg) => (
                        <div key={msg.id} className={`flex items-start gap-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.sender === 'ai' && <div className="p-2 bg-indigo-500 text-white rounded-full"><BotIcon className="w-6 h-6"/></div>}
                            <div className={`max-w-xl p-4 rounded-2xl shadow-md ${msg.sender === 'ai' ? 'bg-white text-gray-700 rounded-tl-none' : 'bg-indigo-500 text-white rounded-br-none'}`}>
                                {msg.text && <p className="whitespace-pre-wrap">{msg.text}</p>}
                                {msg.products && (
                                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {msg.products.map(product => (
                                            <ProductCard key={product.id} product={product} />
                                        ))}
                                    </div>
                                )}
                            </div>
                            {msg.sender === 'user' && <div className="p-2 bg-gray-300 text-gray-700 rounded-full"><UserIcon className="w-6 h-6"/></div>}
                        </div>
                    ))}
                    {isLoading && (
                         <div className="flex items-start gap-4 justify-start">
                           <div className="p-2 bg-indigo-500 text-white rounded-full"><BotIcon className="w-6 h-6"/></div>
                           <div className="max-w-xl p-4 rounded-2xl shadow-md bg-white text-gray-700 rounded-tl-none flex items-center space-x-2">
                                <span className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce"></span>
                           </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>
                
                <form onSubmit={handleUserInput} className="bg-white border-t border-gray-200 p-4">
                    <div className="flex items-center bg-gray-100 rounded-full p-2">
                        <input
                            type="text"
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            placeholder="Ask me to find a product or add to cart..."
                            className="flex-1 bg-transparent px-4 text-gray-800 placeholder-gray-500 focus:outline-none"
                            disabled={isLoading || isFetchingProducts}
                        />
                        <button type="submit" className="bg-indigo-600 text-white rounded-full p-3 hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors" disabled={isLoading || isFetchingProducts || !userInput.trim()}>
                            <SendIcon className="w-6 h-6" />
                        </button>
                    </div>
                </form>
            </main>

            {/* Cart Sidebar */}
            <aside className="w-full md:w-96 bg-white border-l border-gray-200 flex flex-col shadow-lg">
                <div className="p-4 border-b flex items-center justify-center gap-2">
                    <ShoppingCartIcon className="w-6 h-6 text-gray-700"/>
                    <h2 className="text-xl font-bold text-gray-800">Your Cart</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                    {cart.length === 0 ? (
                        <div className="text-center text-gray-500 mt-10">
                            <p>Your cart is empty.</p>
                            <p className="text-sm">Add items through the chat!</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {cart.map(item => (
                                <div key={`${item.product.id}-${item.size}`} className="flex items-center gap-4 bg-gray-50 p-2 rounded-lg">
                                    <img src={item.product.image} alt={item.product.name} className="w-16 h-16 rounded-md object-cover"/>
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-800">{item.product.name}</h3>
                                        <p className="text-sm text-gray-500">Size: {item.size}</p>
                                        <p className="text-sm text-indigo-600 font-medium">₹{(item.product.price).toLocaleString()}</p>
                                    </div>
                                    <p className="font-semibold text-gray-700">x{item.quantity}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="p-4 border-t bg-gray-50">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-lg font-semibold text-gray-800">Total</span>
                        <span className="text-2xl font-bold text-indigo-600">₹{totalCartPrice.toLocaleString()}</span>
                    </div>
                    <button 
                        onClick={() => processAIAction({action: 'CHECKOUT', params: {}, reply: "Let's checkout!"})}
                        disabled={cart.length === 0}
                        className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 transition-colors"
                    >
                        Checkout
                    </button>
                </div>
            </aside>
        </div>
    );
};

export default App;